import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors fetchThread() / markThreadRead() — student side only.
// The "other party" MUST be an actual admin account, verified server-side —
// otherwise a student could pass any arbitrary user id as `adminId` and
// read a DM thread that isn't theirs (the old RLS policy on `messages`
// would have blocked that; this check replaces it).
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

async function assertIsAdmin(supabase: ReturnType<typeof createAdminClient>, userId: string): Promise<boolean> {
  const { data } = await supabase.from('users').select('role').eq('id', userId).maybeSingle();
  return data?.role === 'admin';
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const url = new URL(req.url);
  const adminId = url.searchParams.get('adminId');
  if (!adminId) {
    return corsJson(req, { error: 'adminId is required.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  if (!(await assertIsAdmin(supabase, adminId))) {
    return corsJson(req, { error: 'Invalid admin.' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`and(sender_id.eq.${auth.sub},recipient_id.eq.${adminId}),and(sender_id.eq.${adminId},recipient_id.eq.${auth.sub})`)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[portal/messages/thread GET] failed:', error);
    return corsJson(req, { error: 'Could not load messages.' }, { status: 500 });
  }

  // Fire-and-forget read receipt, same as the old markThreadRead() call
  // site in ContactAdmin.tsx — folded in here so the portal doesn't need a
  // second round trip for it.
  await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('recipient_id', auth.sub)
    .eq('sender_id', adminId)
    .eq('is_read', false);

  return corsJson(req, { messages: data || [] });
}
