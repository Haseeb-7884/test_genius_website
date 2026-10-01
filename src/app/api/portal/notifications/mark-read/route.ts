import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors markNotificationRead() — ownership-checked here since
// the function signature itself doesn't take a user id.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function POST(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  let body: { id?: unknown };
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }
  if (typeof body.id !== 'string') {
    return corsJson(req, { error: 'id is required.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', body.id)
    .eq('user_id', auth.sub); // ownership enforced here, not by the client

  if (error) {
    console.error('[portal/notifications/mark-read POST] failed:', error);
    return corsJson(req, { error: 'Could not update notification.' }, { status: 500 });
  }
  return corsJson(req, { ok: true });
}
