import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors getFirstAdminId()/getAdminInfo() — this app currently
// has exactly one admin account; used by the student "Contact Admin" page
// to know who to message. No RPC needed (get_admin_info() exists only to
// get around RLS for an authenticated student; the admin client already
// bypasses RLS entirely).
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('users')
    .select('id, name')
    .eq('role', 'admin')
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('[portal/messages/admin-id GET] failed:', error);
    return corsJson(req, { error: 'Could not find admin.' }, { status: 500 });
  }
  return corsJson(req, { admin: data });
}
