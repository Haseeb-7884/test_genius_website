import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4: mirrors getPoolCount() — a plain count, not user-owned data,
// just gated behind `authenticated` in the DB the same way questions
// themselves are. No RPC needed; a direct count via the admin client.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const url = new URL(req.url);
  const subcategoryId = url.searchParams.get('subcategoryId');
  const difficulty = url.searchParams.get('difficulty');
  if (!subcategoryId) {
    return corsJson(req, { error: 'subcategoryId is required.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  let query = supabase
    .from('questions')
    .select('*', { count: 'exact', head: true })
    .eq('subcategory_id', subcategoryId);
  if (difficulty) {
    query = query.eq('difficulty', difficulty);
  } else {
    query = query.or('difficulty.is.null,difficulty.neq.expert');
  }

  const { count, error } = await query;
  if (error) {
    console.error('[portal/questions/pool-count GET] failed:', error);
    return corsJson(req, { error: 'Could not count questions.' }, { status: 500 });
  }
  return corsJson(req, { count: count || 0 });
}
