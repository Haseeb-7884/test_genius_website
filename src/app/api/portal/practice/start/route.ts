import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4: mirrors startPracticeSession() — calls the service-role-only
// start_practice_session_for_user() RPC (see the _for_user migration).
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

interface StartBody {
  categoryId?: unknown;
  subcategoryId?: unknown;
  difficulty?: unknown;
  timeLimitMinutes?: unknown;
  passingPercentage?: unknown;
  title?: unknown;
}

export async function POST(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  let body: StartBody;
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }
  if (typeof body.categoryId !== 'string' || typeof body.subcategoryId !== 'string') {
    return corsJson(req, { error: 'categoryId and subcategoryId are required.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc('start_practice_session_for_user', {
    p_user_id: auth.sub,
    p_category_id: body.categoryId,
    p_subcategory_id: body.subcategoryId,
    p_difficulty: typeof body.difficulty === 'string' ? body.difficulty : null,
    p_time_limit_minutes: typeof body.timeLimitMinutes === 'number' ? body.timeLimitMinutes : 10,
    p_passing_percentage: typeof body.passingPercentage === 'number' ? body.passingPercentage : 60,
    p_title: typeof body.title === 'string' ? body.title : null,
  });

  if (error) {
    console.error('[portal/practice/start POST] failed:', error);
    return corsJson(req, { error: 'Could not start session.' }, { status: 500 });
  }
  return corsJson(req, { quizId: data as string });
}
