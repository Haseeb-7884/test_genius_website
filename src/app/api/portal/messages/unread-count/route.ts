import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors fetchMyUnreadMessageCount() ─────────────────────────
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  const { count, error } = await supabase
    .from('messages')
    .select('*', { count: 'exact', head: true })
    .eq('recipient_id', auth.sub)
    .eq('is_read', false);

  if (error) {
    console.error('[portal/messages/unread-count GET] failed:', error);
    return corsJson(req, { error: 'Could not count messages.' }, { status: 500 });
  }
  return corsJson(req, { count: count || 0 });
}
