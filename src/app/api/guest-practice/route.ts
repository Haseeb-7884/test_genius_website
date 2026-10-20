import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/public';
import { fetchGuestPracticeLimit } from '../../../lib/data';

// ── Guest (no-login) MCQ practice endpoint ──────────────────────────────────
// Routed through a Next.js API route rather than calling the Supabase RPC
// directly from the browser (even though get_guest_practice_questions is
// GRANTed to anon and could be called client-side) for exactly one reason:
// this is the only place that sees the visitor's real IP, which is what the
// rate limiter below needs. The RPC itself is already scoped narrowly (one
// subcategory per call, hard-capped at 50 rows) — this route adds the
// second, independent layer: capping how often any one visitor can call it
// at all.
// Per-RPC-call ceiling — matches the SQL function's own LEAST(..., 50) cap.
// The actual batch size served is the admin-controlled setting (5..50,
// guest_practice_settings), read server-side below; the client no longer
// gets any say in it.
const MAX_QUESTIONS = 50;

// How many rows to ask the RPC for when `needed` are wanted: 2x headroom for
// dedupe losses and tier backfill, +5 floor, never above the RPC cap. Keeps
// the query light (the anon role has a ~3s statement timeout) instead of
// always pulling 50 random rows per tier.
const fetchSize = (needed: number) => Math.min(MAX_QUESTIONS, Math.max(5, needed * 2 + 5));

// Client-confirmed mix for the guest 20-question practice batch: 50% easy,
// 30% medium, 20% hard — and intermixed (shuffled), never grouped in blocks
// by difficulty. For 20 that's exactly 10/6/4 with no rounding needed; the
// rounding + drift-correction below keeps it exact for any other total too.
const DIFFICULTY_MIX: { difficulty: 'easy' | 'medium' | 'hard'; pct: number }[] = [
  { difficulty: 'easy', pct: 0.5 },
  { difficulty: 'medium', pct: 0.3 },
  { difficulty: 'hard', pct: 0.2 },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 30; // batches per IP per window — a real practice
// session is several batches (10 Qs each) in a row, so this is generous for
// genuine use while still bounding a scripted scrape of every subject's
// answer key.

// Same in-memory, best-effort, per-IP limiter as /api/geni-chat — see that
// route's comment for the serverless-instance caveat. Kept as its own copy
// (not a shared module) so the two endpoints' limits stay independently
// tunable; this one guards real answer data, not just chat replies.
const rateLimitStore = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateLimitStore.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    rateLimitStore.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateLimitStore.set(ip, recent);
  return false;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

// Bulk-uploaded pools often contain reworded "variant" copies of the same
// underlying question (see the "[Medium #287] ... (Variant 287)" text
// pattern) — get_guest_practice_questions has no way to know two rows are
// really the same question, so a random draw could hand a guest several
// near-identical questions in one batch. This collapses each question to a
// content-only key (strip numbering/punctuation, drop filler words, sort
// what's left) so true duplicates collide — same normalization the admin
// portal already uses for its own upload-time dedup check.
const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'do', 'does', 'did', 'done',
  'what', 'which', 'who', 'whom', 'whose', 'when', 'where', 'why', 'how',
  'of', 'in', 'on', 'at', 'to', 'for', 'and', 'or', 'but', 'if', 'then', 'than',
  'this', 'that', 'these', 'those', 'it', 'its',
  'as', 'with', 'by', 'from', 'so', 'such', 'also',
]);

function normalizeForDedup(text: string): string {
  const cleaned = text
    .toLowerCase()
    // Test-upload labels like "[Easy #213]" and "(Variant 213)" are not part
    // of the question — without stripping them, 25,000 copies of the same
    // question looked "different" because only the label number changed.
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\(\s*variant[^)]*\)/g, ' ')
    .replace(/^\s*\d+[.)]\s*/, '')
    .replace(/[?.,!;:'"()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const tokens = cleaned.split(' ').filter((t) => t && !STOPWORDS.has(t));
  return Array.from(new Set(tokens)).sort().join(' ');
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "You're practicing a bit too quickly — please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: { subcategoryId?: unknown; limit?: unknown; difficulty?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const subcategoryId = body.subcategoryId;
  if (typeof subcategoryId !== 'string' || !subcategoryId) {
    return NextResponse.json({ error: 'subcategoryId is required.' }, { status: 400 });
  }

  // Admin-controlled batch size (5..50). A client-sent `limit` is ignored on
  // purpose — otherwise anyone could request more than the admin allows.
  const limit = await fetchGuestPracticeLimit();

  const requestedDifficulty = typeof body.difficulty === 'string' && VALID_DIFFICULTIES.has(body.difficulty)
    ? body.difficulty
    : null;

  try {
    const supabase = await createClient();
    type GuestQuestion = { id: string; question_text: string; difficulty: string | null; options: unknown };

    const dedupe = (rows: GuestQuestion[], seen: Set<string>): GuestQuestion[] => {
      const withOptions = rows.filter((q) => Array.isArray(q.options) && (q.options as unknown[]).length > 0);
      const out: GuestQuestion[] = [];
      for (const q of withOptions) {
        const key = normalizeForDedup(q.question_text);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(q);
      }
      return out;
    };

    let questions: GuestQuestion[];

    if (requestedDifficulty) {
      // A specific difficulty was asked for (not the normal guest-practice
      // path today, but kept working) — single pool, dedupe, trim.
      const { data, error } = await supabase.rpc('get_guest_practice_questions', {
        p_subcategory_id: subcategoryId,
        p_limit: fetchSize(limit),
        p_difficulty: requestedDifficulty,
      });
      if (error) {
        console.error('[guest-practice] RPC failed:', error);
        return NextResponse.json({ error: 'Could not load practice questions. Please try again.' }, { status: 500 });
      }
      questions = dedupe((data || []) as GuestQuestion[], new Set()).slice(0, limit);
    } else {
      // Normal path — weighted 50/30/20 easy/medium/hard mix, one RPC call
      // per tier (each capped at the RPC's own max of 50), then
      // deduped across the combined pool and shuffled together so the
      // difficulties actually intermix instead of arriving in three blocks.
      let counts = DIFFICULTY_MIX.map((m) => Math.round(limit * m.pct));
      const drift = limit - counts.reduce((a, b) => a + b, 0);
      counts[0] += drift; // correct any rounding drift on the easy tier

      const results = await Promise.all(
        DIFFICULTY_MIX.map((m) =>
          supabase.rpc('get_guest_practice_questions', {
            p_subcategory_id: subcategoryId,
            p_limit: fetchSize(Math.round(limit * m.pct)),
            p_difficulty: m.difficulty,
          })
        )
      );
      for (const r of results) {
        if (r.error) console.error('[guest-practice] tier RPC failed:', r.error);
      }
      // If every tier call actually failed (not just "no rows for this
      // difficulty" — a real DB/network error on each one), don't let that
      // fall through as a silent empty batch; the client would show "No
      // practice questions are available" which is misleading for a
      // transient failure. Say so plainly instead.
      if (results.every((r) => r.error)) {
        return NextResponse.json({ error: 'Could not load practice questions. Please try again.' }, { status: 500 });
      }

      const seen = new Set<string>();
      const picked: GuestQuestion[] = [];
      const leftovers: GuestQuestion[] = [];
      results.forEach((r, i) => {
        const targetCount = counts[i];
        const pool = dedupe((r.data || []) as GuestQuestion[], seen);
        picked.push(...pool.slice(0, targetCount));
        leftovers.push(...pool.slice(targetCount));
      });

      // A thin pool in one difficulty (e.g. very few "hard" questions in a
      // small subject) shouldn't mean handing back fewer than asked for if
      // another tier has spares — backfill from leftovers before giving up.
      if (picked.length < limit) picked.push(...leftovers.slice(0, limit - picked.length));

      questions = shuffle(picked).slice(0, limit);
    }

    return NextResponse.json({ questions });
  } catch (err) {
    console.error('[guest-practice] unexpected failure:', err);
    return NextResponse.json({ error: 'Could not load practice questions. Please try again.' }, { status: 500 });
  }
}
