import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4: mirrors fetchStudentSubcategoryProgress() ───────────────────
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const url = new URL(req.url);
  const subcategoryId = url.searchParams.get('subcategoryId');
  if (!subcategoryId) {
    return corsJson(req, { error: 'subcategoryId is required.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .rpc('get_student_subcategory_progress_for_user', {
      p_user_id: auth.sub,
      p_subcategory_id: subcategoryId,
    })
    .single();

  if (error || !data) {
    console.error('[portal/expert/progress GET] failed:', error);
    return corsJson(req, { error: 'Could not load progress.' }, { status: 500 });
  }
  return corsJson(req, { progress: data });
}
