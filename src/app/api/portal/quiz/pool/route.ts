import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';
import { attachOptionsAndDedupe } from '../../../../../lib/portalQuestions';

// ── Phase 4: mirrors fetchQuizPoolExcludingSeen() ─────────────────────────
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
  const { data: questions, error } = await supabase.rpc('get_quiz_pool_excluding_seen_for_user', {
    p_user_id: auth.sub,
    p_subcategory_id: subcategoryId,
    p_difficulty: difficulty || null,
    p_limit: limit,
  });

  if (error || !questions) {
    console.error('[portal/quiz/pool GET] failed:', error);
    return corsJson(req, { error: 'Could not load quiz questions.' }, { status: 500 });
  }

  const withOptions = await attachOptionsAndDedupe(supabase, questions);
  return corsJson(req, { questions: withOptions });
}
