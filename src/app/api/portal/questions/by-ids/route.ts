import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';
import { attachOptionsAndDedupe } from '../../../../../lib/portalQuestions';

// ── Phase 4: mirrors fetchQuestionsByIds() — used by ResultsPage to show
// full question detail (with options) after an attempt is submitted.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function POST(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  let body: { ids?: unknown };
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }
  if (!Array.isArray(body.ids)) {
    return corsJson(req, { error: 'ids must be an array.' }, { status: 400 });
  }
  const ids = body.ids.filter((id): id is string => typeof id === 'string');
  if (ids.length === 0) {
    return corsJson(req, { questions: [] });
  }

  const supabase = createAdminClient();
  const ID_CHUNK = 100;
  const PAGE_SIZE = 1000;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let questions: any[] = [];

  for (let i = 0; i < ids.length; i += ID_CHUNK) {
    const chunk = ids.slice(i, i + ID_CHUNK);
    let from = 0;
    while (true) {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .in('id', chunk)
        .range(from, from + PAGE_SIZE - 1);
      if (error) {
        console.error('[portal/questions/by-ids POST] failed:', error);
        return corsJson(req, { error: 'Could not load questions.' }, { status: 500 });
      }
      if (!data || data.length === 0) break;
      questions = questions.concat(data);
      from += data.length;
      if (data.length < PAGE_SIZE) break;
    }
  }

  const withOptions = await attachOptionsAndDedupe(supabase, questions);
  return corsJson(req, { questions: withOptions });
}
