import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/public';

// ── Guest (no-login) MCQ practice endpoint ──────────────────────────────────
// Routed through a Next.js API route rather than calling the Supabase RPC
// directly from the browser (even though get_guest_practice_questions is
// GRANTed to anon and could be called client-side) for exactly one reason:
// this is the only place that sees the visitor's real IP, which is what the
// rate limiter below needs. The RPC itself is already scoped narrowly (one
// subcategory per call, hard-capped at 20 rows) — this route adds the
// second, independent layer: capping how often any one visitor can call it
// at all.
const MAX_QUESTIONS = 20;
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

  const limit = typeof body.limit === 'number' && Number.isFinite(body.limit)
    ? Math.min(Math.max(Math.trunc(body.limit), 1), MAX_QUESTIONS)
    : 10;

  const difficulty = typeof body.difficulty === 'string' && VALID_DIFFICULTIES.has(body.difficulty)
    ? body.difficulty
    : null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('get_guest_practice_questions', {
      p_subcategory_id: subcategoryId,
      p_limit: limit,
      p_difficulty: difficulty,
    });

    if (error) {
      console.error('[guest-practice] RPC failed:', error);
      return NextResponse.json({ error: 'Could not load practice questions. Please try again.' }, { status: 500 });
    }

    // Questions with zero options (shouldn't normally happen, but a
    // half-uploaded pool is exactly the kind of edge case seen before in
    // this app — see the unassigned-MCQs cleanup work) would otherwise
    // render an empty, unanswerable card. Drop them here rather than
    // pushing that check into every consumer of this endpoint.
    const questions = (data || []).filter(
      (q: { options: unknown }) => Array.isArray(q.options) && q.options.length > 0
    );

    return NextResponse.json({ questions });
  } catch (err) {
    console.error('[guest-practice] unexpected failure:', err);
    return NextResponse.json({ error: 'Could not load practice questions. Please try again.' }, { status: 500 });
  }
}
