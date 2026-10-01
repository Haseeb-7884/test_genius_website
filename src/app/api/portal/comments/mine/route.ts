import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors fetchMyComments() in the portal's src/lib/commentsDb.ts
// Matched by the token's own email (never a client-supplied one) — same
// "own data only" guarantee the old "students_can_read_own_comments_by_email"
// RLS policy gave, just enforced here instead.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('comments')
    .select('*, blog:blogs(title, slug), job:jobs(title, slug)')
    .eq('guest_email', auth.email.toLowerCase())
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[portal/comments/mine GET] failed:', error);
    return corsJson(req, { error: 'Could not load comments.' }, { status: 500 });
  }
  return corsJson(req, { comments: data || [] });
}
