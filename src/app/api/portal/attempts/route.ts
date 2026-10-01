import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../lib/auth/portalUser';

// ── Phase 4: mirrors fetchAttemptsByUser() / createAttempt() in the
// portal's src/lib/db.ts ────────────────────────────────────────────────
// user_id is ALWAYS taken from the verified token (`auth.sub`), never from
// the request body — see the long comment in portalUser.ts for why that's
// the entire security boundary here now that RLS is bypassed.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('attempts')
    .select('*')
    .eq('user_id', auth.sub)
    .order('submitted_at', { ascending: false });

  if (error) {
    console.error('[portal/attempts GET] failed:', error);
    return corsJson(req, { error: 'Could not load attempts.' }, { status: 500 });
  }
  return corsJson(req, { attempts: data || [] });
}

interface CreateAttemptBody {
  quiz_id?: unknown;
  score?: unknown;
  total_marks?: unknown;
  percentage?: unknown;
  passed?: unknown;
  time_taken_seconds?: unknown;
  submitted_at?: unknown;
  mode?: unknown;
}

export async function POST(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  let body: CreateAttemptBody;
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }

  if (typeof body.quiz_id !== 'string') {
    return corsJson(req, { error: 'quiz_id is required.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('attempts')
    .insert({
      user_id: auth.sub, // forced — never trust a client-supplied user_id
      quiz_id: body.quiz_id,
      score: typeof body.score === 'number' ? body.score : 0,
      total_marks: typeof body.total_marks === 'number' ? body.total_marks : 0,
      percentage: typeof body.percentage === 'number' ? body.percentage : 0,
      passed: typeof body.passed === 'boolean' ? body.passed : false,
      time_taken_seconds: typeof body.time_taken_seconds === 'number' ? body.time_taken_seconds : 0,
      submitted_at: typeof body.submitted_at === 'string' ? body.submitted_at : null,
      mode: body.mode === 'practice' ? 'practice' : 'quiz',
      started_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error || !data) {
    console.error('[portal/attempts POST] failed:', error);
    return corsJson(req, { error: 'Could not create attempt.' }, { status: 500 });
  }
  return corsJson(req, { attempt: data });
}
