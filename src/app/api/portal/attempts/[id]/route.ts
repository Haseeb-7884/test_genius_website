import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4: mirrors fetchAttemptById() — ownership-checked in code here
// instead of by the old "attempts_select" RLS policy (auth.uid() = user_id
// OR staff). No staff path: these custom-auth routes are student-only for
// now (admin/staff stay on the old Supabase-Auth system).
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('attempts')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[portal/attempts/:id GET] failed:', error);
    return corsJson(req, { error: 'Could not load attempt.' }, { status: 500 });
  }
  if (!data || data.user_id !== auth.sub) {
    // Same response for "doesn't exist" and "exists but isn't yours" — no
    // reason to let a caller distinguish the two.
    return corsJson(req, { error: 'Attempt not found.' }, { status: 404 });
  }
  return corsJson(req, { attempt: data });
}
