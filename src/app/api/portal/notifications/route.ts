import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors fetchMyNotifications() / fetchMyNotificationsPaginated()
// in the portal's src/lib/notificationsDb.ts ──────────────────────────────
// ?page and ?pageSize present → paginated shape ({notifications, total}).
// Neither present → plain most-recent-N shape (the bell dropdown), capped
// via ?limit (default 20), matching fetchMyNotifications()'s own default.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const url = new URL(req.url);
  const supabase = createAdminClient();

  if (url.searchParams.has('page')) {
    const page = Number(url.searchParams.get('page') || '0');
    const pageSize = Number(url.searchParams.get('pageSize') || '20');
    const from = page * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await supabase
      .from('notifications')
      .select('*', { count: 'exact' })
      .eq('user_id', auth.sub)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('[portal/notifications GET paginated] failed:', error);
      return corsJson(req, { error: 'Could not load notifications.' }, { status: 500 });
    }
    return corsJson(req, { notifications: data || [], total: count || 0 });
  }

  const limit = Number(url.searchParams.get('limit') || '20');
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', auth.sub)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[portal/notifications GET] failed:', error);
    return corsJson(req, { error: 'Could not load notifications.' }, { status: 500 });
  }
  return corsJson(req, { notifications: data || [] });
}
