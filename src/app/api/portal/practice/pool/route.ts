import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';
import { attachOptionsAndDedupe } from '../../../../../lib/portalQuestions';

// ── Phase 4: mirrors fetchPracticePool() ──────────────────────────────────
// get_practice_pool() doesn't read auth.uid() at all (Practice mode is
// deliberately unrestricted — see 20260929000000_perf_pool_stats_and_
// practice_draw.sql) so no _for_user variant was needed; it's only
// reachable here because it's `TO authenticated`-gated and a custom-auth
// user has no Supabase session to present that role with.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const url = new URL(req.url);
  const subcategoryId = url.searchParams.get('subcategoryId');
  const difficulty = url.searchParams.get('difficulty');
  const limit = Number(url.searchParams.get('limit') || '20');
  if (!subcategoryId) {
    return corsJson(req, { error: 'subcategoryId is required.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: questions, error } = await supabase.rpc('get_practice_pool', {
    p_subcategory_id: subcategoryId,
    p_difficulty: difficulty || null,
    p_limit: limit,
  });

  if (error || !questions) {
    console.error('[portal/practice/pool GET] failed:', error);
    return corsJson(req, { error: 'Could not load practice questions.' }, { status: 500 });
  }

  const withOptions = await attachOptionsAndDedupe(supabase, questions);
  return corsJson(req, { questions: withOptions });
}
