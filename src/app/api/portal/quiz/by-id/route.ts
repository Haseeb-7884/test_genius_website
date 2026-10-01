import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4: mirrors fetchQuizById() — needed by ResultsPage/MyCertificates
// to show the quiz title/subcategory for a past attempt. Not user-owned
// (quiz metadata, low sensitivity) — just gated behind a valid portal token.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  if (!id) {
    return corsJson(req, { error: 'id is required.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.from('quizzes').select('*').eq('id', id).maybeSingle();
  if (error) {
    console.error('[portal/quiz/by-id GET] failed:', error);
    return corsJson(req, { error: 'Could not load quiz.' }, { status: 500 });
  }
  return corsJson(req, { quiz: data });
}
