import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4: mirrors recordQuizExposure() ─────────────────────────────────
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

interface Body {
  subcategoryId?: unknown;
  questionIds?: unknown;
}

export async function POST(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }
  if (typeof body.subcategoryId !== 'string' || !Array.isArray(body.questionIds)) {
    return corsJson(req, { error: 'subcategoryId and questionIds are required.' }, { status: 400 });
  }
  const questionIds = body.questionIds.filter((id): id is string => typeof id === 'string');
  if (questionIds.length === 0) {
    return corsJson(req, { ok: true });
  }

  const supabase = createAdminClient();
  const { error } = await supabase.rpc('record_quiz_exposure_for_user', {
    p_user_id: auth.sub,
    p_subcategory_id: body.subcategoryId,
    p_question_ids: questionIds,
  });

  if (error) {
    console.error('[portal/quiz/exposure POST] failed:', error);
    return corsJson(req, { error: 'Could not record exposure.' }, { status: 500 });
  }
  return corsJson(req, { ok: true });
}
