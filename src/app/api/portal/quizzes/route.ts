import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors fetchQuizzes() — used by MyHistory.tsx to map a past
// attempt's quiz_id to a title. Called with publishedOnly=false (every
// quiz row, including the unpublished practice/quiz-session rows every
// attempt actually points at), which needs "Authenticated can view all
// quizzes" — any real Supabase session — same root cause as everything
// else here. Not user-owned data (quiz rows aren't scoped to a student),
// just gated behind a valid portal token like the other read-only routes.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const url = new URL(req.url);
  const publishedOnly = url.searchParams.get('publishedOnly') === 'true';

  const supabase = createAdminClient();
  let query = supabase.from('quizzes').select('*');
  if (publishedOnly) query = query.eq('is_published', true);

  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) {
    console.error('[portal/quizzes GET] failed:', error);
    return corsJson(req, { error: 'Could not load quizzes.' }, { status: 500 });
  }
  return corsJson(req, { quizzes: data || [] });
}
