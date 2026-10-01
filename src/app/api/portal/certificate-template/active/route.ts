import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4: mirrors fetchActiveTemplate() ────────────────────────────────
// Not user-owned data (the active certificate template is global), but
// still gated behind a valid portal token rather than left open — no
// legitimate reason for this to be reachable without being signed in.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('certificate_templates')
    .select('*')
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    console.error('[portal/certificate-template/active GET] failed:', error);
    return corsJson(req, { error: 'Could not load certificate template.' }, { status: 500 });
  }
  return corsJson(req, { template: data });
}
