import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors the RPC half of fetchPoolStats() (db.ts) — the
// get_admin_pool_stats() RPC doesn't read auth.uid() at all, it's just
// `TO authenticated`-gated, same root cause as get_practice_pool. The
// portal still calls fetchCategoriesTree() directly for the other half
// (categories are publicly readable, no change needed there) and merges
// the two client-side exactly as fetchPoolStats() already does.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc('get_admin_pool_stats');

  if (error) {
    console.error('[portal/questions/pool-stats GET] failed:', error);
    return corsJson(req, { error: 'Could not load pool stats.' }, { status: 500 });
  }
  return corsJson(req, { rows: data || [] });
}
