import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors fetchTicketThread() / sendTicketMessage() — student
// side only, ownership-checked against the parent ticket's student_id.
// Claim-on-first-staff-reply + notifications are handled by
// trg_handle_new_ticket_message (20260808020000_assignment_aware_routing.sql),
// which still fires normally on an admin-client insert.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

async function assertOwnsTicket(
  supabase: ReturnType<typeof createAdminClient>,
  ticketId: string,
  studentId: string
): Promise<boolean> {
  const { data } = await supabase.from('tickets').select('student_id').eq('id', ticketId).maybeSingle();
  return !!data && data.student_id === studentId;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  if (!(await assertOwnsTicket(supabase, id, auth.sub))) {
    return corsJson(req, { error: 'Ticket not found.' }, { status: 404 });
  }

  const { data, error } = await supabase
    .from('ticket_messages')
    .select('*, users(name, role)')
    .eq('ticket_id', id)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[portal/tickets/:id/messages GET] failed:', error);
    return corsJson(req, { error: 'Could not load ticket thread.' }, { status: 500 });
  }

  const messages = (data || []).map((m) => ({
    ...m,
    sender_name: (m.users as { name: string; role: string } | null)?.name || 'Unknown',
    sender_role: (m.users as { name: string; role: string } | null)?.role || '',
  }));
  return corsJson(req, { messages });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  if (!(await assertOwnsTicket(supabase, id, auth.sub))) {
    return corsJson(req, { error: 'Ticket not found.' }, { status: 404 });
  }

  let body: { body?: unknown };
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }
  if (typeof body.body !== 'string' || !body.body.trim()) {
    return corsJson(req, { error: 'body is required.' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('ticket_messages')
    .insert({ ticket_id: id, sender_id: auth.sub, body: body.body })
    .select()
    .single();

  if (error || !data) {
    console.error('[portal/tickets/:id/messages POST] failed:', error);
    return corsJson(req, { error: 'Could not send message.' }, { status: 500 });
  }
  return corsJson(req, { message: data });
}
