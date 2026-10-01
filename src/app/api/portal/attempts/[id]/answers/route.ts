import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../../lib/auth/portalUser';

// ── Phase 4: mirrors fetchAttemptAnswers() / createAttemptAnswers() ──────
// Ownership check goes through the parent attempt (matching the old
// "attempt_answers_select/insert" RLS policies, which joined to attempts to
// check attempts.user_id = auth.uid()).
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

async function assertOwnsAttempt(
  supabase: ReturnType<typeof createAdminClient>,
  attemptId: string,
  userId: string
): Promise<boolean> {
  const { data } = await supabase.from('attempts').select('user_id').eq('id', attemptId).maybeSingle();
  return !!data && data.user_id === userId;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  if (!(await assertOwnsAttempt(supabase, id, auth.sub))) {
    return corsJson(req, { error: 'Attempt not found.' }, { status: 404 });
  }

  const { data, error } = await supabase.from('attempt_answers').select('*').eq('attempt_id', id);
  if (error) {
    console.error('[portal/attempts/:id/answers GET] failed:', error);
    return corsJson(req, { error: 'Could not load answers.' }, { status: 500 });
  }
  return corsJson(req, { answers: data || [] });
}

interface AnswerInput {
  question_id?: unknown;
  selected_option_id?: unknown;
  is_correct?: unknown;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  if (!(await assertOwnsAttempt(supabase, id, auth.sub))) {
    return corsJson(req, { error: 'Attempt not found.' }, { status: 404 });
  }

  let body: { answers?: AnswerInput[] };
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }
  if (!Array.isArray(body.answers)) {
    return corsJson(req, { error: 'answers must be an array.' }, { status: 400 });
  }

  const rows = body.answers
    .filter((a) => typeof a.question_id === 'string')
    .map((a) => ({
      attempt_id: id, // forced — every row is pinned to THIS (already-owned) attempt
      question_id: a.question_id,
      selected_option_id: typeof a.selected_option_id === 'string' ? a.selected_option_id : null,
      is_correct: typeof a.is_correct === 'boolean' ? a.is_correct : false,
    }));

  if (rows.length === 0) {
    return corsJson(req, { answers: [] });
  }

  const { data, error } = await supabase.from('attempt_answers').insert(rows).select();
  if (error) {
    console.error('[portal/attempts/:id/answers POST] failed:', error);
    return corsJson(req, { error: 'Could not save answers.' }, { status: 500 });
  }
  return corsJson(req, { answers: data || [] });
}
