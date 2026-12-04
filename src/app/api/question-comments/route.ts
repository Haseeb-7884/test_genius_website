import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/public';
import { createAdminClient } from '../../../lib/supabase/admin';
import { moderateComment } from '../../../lib/commentModeration';

// The admin's "auto-publish" switch (Admin > Comments > MCQ Discussions). ON when the setting
// or its table cannot be read, so the site behaves as before until the switch exists.
async function autoPublishEnabled(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('question_comment_settings').select('auto_publish').eq('id', 1).maybeSingle();
    if (error || !data) return true;
    return data.auto_publish !== false;
  } catch {
    return true;
  }
}

// ── Community Discussion — guest comment submission on an MCQ question ─────
// POST only; reading happens straight from the browser client (see
// questionCommentsDb.ts) since RLS already restricts that to visible rows.
// This route's only job is the one thing a direct insert can't do:
// server-side rate limiting by IP, same pattern as /api/guest-practice —
// this page has far more potential comment targets (every MCQ question)
// than the existing blog/job comments feature ever had, so it gets this
// protection from day one instead of relying on RLS + client validation
// alone.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 10; // comments per IP per window — generous for a
// real visitor leaving a few comments while practicing, tight enough to
// blunt a scripted spam run.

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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(input: { questionId?: unknown; name?: unknown; email?: unknown; comment?: unknown }): string | null {
  if (typeof input.questionId !== 'string' || !input.questionId) return 'Missing question.';
  if (typeof input.name !== 'string' || input.name.trim().length < 2) return 'Please enter your name.';
  if (input.name.trim().length > 80) return 'Name is too long.';
  if (typeof input.email !== 'string' || !EMAIL_RE.test(input.email.trim())) return 'Please enter a valid email address.';
  if (typeof input.comment !== 'string' || input.comment.trim().length < 2) return 'Please write a comment.';
  if (input.comment.trim().length > 2000) return 'Comment is too long (max 2,000 characters).';
  return null;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "You're commenting a bit too quickly — please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: { questionId?: unknown; name?: unknown; email?: unknown; comment?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const validationError = validate(body);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });

  try {
    const name = (body.name as string).trim();
    const comment = (body.comment as string).trim();

    // Publish straight away only when the admin's auto-publish switch is ON and the text passes the
    // automatic check. Anything else is still saved, but unpublished with the reason, for the admin.
    const autoPublish = await autoPublishEnabled();
    const verdict = moderateComment(comment, name);
    const publish = autoPublish && verdict.ok;
    const flagReason = !verdict.ok ? verdict.reason : !autoPublish ? 'Waiting for review (auto-publish is off)' : null;

    const row: Record<string, unknown> = {
      question_id: body.questionId,
      guest_name: name,
      guest_email: (body.email as string).trim().toLowerCase(),
      comment,
      is_hidden: !publish,
    };
    if (flagReason) row.flag_reason = flagReason;

    // The server key lets an unpublished row be saved; without it (not set) a clean comment still posts
    // the old way, and an unpublished one is dropped rather than ever shown.
    let db: ReturnType<typeof createAdminClient>;
    try { db = createAdminClient(); } catch { db = await createClient(); }

    let { error } = await db.from('question_comments').insert(row);
    // The flag_reason column is added by the moderation SQL; until it is run, save without it.
    if (error && (error.code === '42703' || error.code === 'PGRST204') && 'flag_reason' in row) {
      delete row.flag_reason;
      ({ error } = await db.from('question_comments').insert(row));
    }

    if (error) {
      console.error('[question-comments] insert failed:', error);
      if (!publish) return NextResponse.json({ ok: true, published: false });
      return NextResponse.json({ error: 'Could not post your comment. Please try again.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, published: publish });
  } catch (err) {
    console.error('[question-comments] unexpected failure:', err);
    return NextResponse.json({ error: 'Could not post your comment. Please try again.' }, { status: 500 });
  }
}
