import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors sendMessageToAdmin() in messagesDb.ts, including its
// notification fan-out (admin + every manager).
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function POST(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  let body: { adminId?: unknown; body?: unknown };
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }
  if (typeof body.adminId !== 'string' || typeof body.body !== 'string' || !body.body.trim()) {
    return corsJson(req, { error: 'adminId and body are required.' }, { status: 400 });
  }

  const supabase = createAdminClient();

  const { data: adminUser } = await supabase.from('users').select('role').eq('id', body.adminId).maybeSingle();
  if (adminUser?.role !== 'admin') {
    return corsJson(req, { error: 'Invalid admin.' }, { status: 400 });
  }

  const { data: studentUser } = await supabase.from('users').select('name').eq('id', auth.sub).maybeSingle();
  const studentName = studentUser?.name || auth.email;

  const { data: message, error } = await supabase
    .from('messages')
    .insert({ sender_id: auth.sub, recipient_id: body.adminId, body: body.body })
    .select()
    .single();

  if (error || !message) {
    console.error('[portal/messages/send POST] failed:', error);
    return corsJson(req, { error: 'Could not send message.' }, { status: 500 });
  }

  const preview = body.body.slice(0, 100);
  await supabase.from('notifications').insert({
    user_id: body.adminId,
    type: 'message_received',
    title: `New message from ${studentName}`,
    body: preview,
    link: '/admin/messages',
  });

  const { data: managers } = await supabase.from('users').select('id').eq('role', 'manager');
  if (managers && managers.length > 0) {
    await supabase.from('notifications').insert(
      managers.map((m) => ({
        user_id: m.id,
        type: 'message_received' as const,
        title: `New message from ${studentName} to admin`,
        body: preview,
        link: null,
      }))
    );
  }

  return corsJson(req, { message });
}
