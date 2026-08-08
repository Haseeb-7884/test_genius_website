import { createClient } from './supabase/client';

export interface PublicComment {
  id: string;
  guest_name: string;
  comment: string;
  reply: string | null;
  replied_at: string | null;
  created_at: string;
}

export interface CommentTarget {
  blogId?: string;
  jobId?: string;
}

/** Approved comments for one blog post or job listing, newest first. */
export async function fetchApprovedComments(target: CommentTarget): Promise<PublicComment[]> {
  const supabase = createClient();
  let query = supabase
    .from('comments')
    .select('id, guest_name, comment, reply, replied_at, created_at')
    .eq('status', 'approved')
    .order('created_at', { ascending: false });
  query = target.blogId ? query.eq('blog_id', target.blogId) : query.eq('job_id', target.jobId as string);

  const { data, error } = await query;
  if (error) { console.error('Error fetching comments:', error); return []; }
  return data || [];
}

// Note: listing-page comment counts (task #4) are fetched server-side in
// lib/data.ts alongside the rest of that page's data, not from here — this
// file's client (`./supabase/client`) is the browser client, and the
// listing pages are Server Components.

export interface SubmitCommentInput extends CommentTarget {
  name: string;
  email: string;
  comment: string;
  /** Honeypot — real visitors never fill this in; bots that auto-fill every
   * field will, so a non-empty value here means "silently drop it" without
   * telling the caller anything went wrong. */
  website?: string;
}

export interface SubmitCommentResult {
  ok: boolean;
  error?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Client-side validation shared by the form (instant feedback) and the
 * submit call (so nothing invalid ever reaches the DB). */
export function validateComment(input: { name: string; email: string; comment: string }): string | null {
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

export async function submitComment(input: SubmitCommentInput): Promise<SubmitCommentResult> {
  // Honeypot tripped — pretend success, drop silently.
  if (input.website && input.website.trim().length > 0) return { ok: true };

  const error = validateComment(input);
  if (error) return { ok: false, error };

  const supabase = createClient();
  const { error: dbError } = await supabase.from('comments').insert({
    blog_id: input.blogId || null,
    job_id: input.jobId || null,
    guest_name: input.name.trim(),
    guest_email: input.email.trim().toLowerCase(),
    comment: input.comment.trim(),
    status: 'pending',
  });

  if (dbError) { console.error('Error submitting comment:', dbError); return { ok: false, error: 'Something went wrong. Please try again.' }; }
  return { ok: true };
}
