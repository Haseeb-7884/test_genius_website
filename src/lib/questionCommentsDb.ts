import { createClient } from './supabase/client';

// ── Community Discussion (Phase 1: guest practice mode, per-question) ──────
// Same shape/validation as the existing blog/job comments (commentsDb.ts),
// with two deliberate differences per the confirmed requirements:
//  1. One row per QUESTION (question_id), not per blog/job.
//  2. Comments are visible immediately (is_hidden defaults to false) instead
//     of sitting in a pending-approval queue — an admin hides/deletes
//     afterward instead of approving beforehand.
// Reading still goes straight through the browser Supabase client (RLS
// already restricts it to is_hidden = false, same as blog/job comments
// restrict to status = 'approved'). Submitting goes through a dedicated API
// route instead of a direct insert — this page gets far more traffic than
// the handful of blog posts/job listings comments already cover (every one
// of 2,000+ MCQ questions is a possible target), so it gets the same
// IP-based rate limiter the guest-practice question endpoint already uses,
// which the direct-insert blog/job path doesn't have today.

export interface PublicQuestionComment {
  id: string;
  guest_name: string;
  comment: string;
  created_at: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Client-side validation shared by the form (instant feedback) and the
 * submit call (so nothing invalid ever reaches the network). */
export function validateQuestionComment(input: { name: string; email: string; comment: string }): string | null {
  const name = input.name.trim();
  const email = input.email.trim();
  const comment = input.comment.trim();

  if (name.length < 2) return 'Please enter your name.';
  if (name.length > 80) return 'Name is too long.';
  if (!EMAIL_RE.test(email)) return 'Please enter a valid email address.';
  if (comment.length < 2) return 'Please write a comment.';
  if (comment.length > 2000) return 'Comment is too long (max 2,000 characters).';
  return null;
}

/** Visible comments for one question, newest first. */
export async function fetchQuestionComments(questionId: string): Promise<PublicQuestionComment[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('question_comments')
    .select('id, guest_name, comment, created_at')
    .eq('question_id', questionId)
    .eq('is_hidden', false)
    .order('created_at', { ascending: false });

  if (error) { console.error('[questionCommentsDb] fetch failed:', error); return []; }
  return data || [];
}

export interface SubmitQuestionCommentInput {
  questionId: string;
  name: string;
  email: string;
  comment: string;
  /** Honeypot — real visitors never fill this in. Non-empty means "silently
   * drop it" without telling the caller (or any bot) anything went wrong. */
  website?: string;
}

export interface SubmitQuestionCommentResult {
  ok: boolean;
  error?: string;
  /** false when the comment was saved but is waiting for the admin (auto-publish off, or the automatic check flagged it). */
  published?: boolean;
}

export async function submitQuestionComment(input: SubmitQuestionCommentInput): Promise<SubmitQuestionCommentResult> {
  if (input.website && input.website.trim().length > 0) return { ok: true };

  const error = validateQuestionComment(input);
  if (error) return { ok: false, error };

  try {
    const res = await fetch('/api/question-comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId: input.questionId,
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        comment: input.comment.trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'Something went wrong. Please try again.' };
    return { ok: true, published: data.published !== false };
  } catch {
    return { ok: false, error: 'Could not post your comment. Check your connection and try again.' };
  }
}
