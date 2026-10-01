import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors fetchMyTickets() / createTicket() — student side only.
// Assignment + staff notification for a new ticket are handled by DB
// triggers (trg_handle_new_ticket_message-adjacent triggers on `tickets`
// itself per 20260808020000_assignment_aware_routing.sql), which still fire
// normally on an admin-client insert — nothing extra to replicate here.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('tickets')
    .select('*')
    .eq('student_id', auth.sub)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[portal/tickets GET] failed:', error);
    return corsJson(req, { error: 'Could not load tickets.' }, { status: 500 });
  }
  return corsJson(req, { tickets: data || [] });
}

interface Body {
  subject?: unknown;
  description?: unknown;
  category?: unknown;
  priority?: unknown;
}

export async function POST(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }
  if (typeof body.subject !== 'string' || typeof body.description !== 'string') {
    return corsJson(req, { error: 'subject and description are required.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('tickets')
    .insert({
      student_id: auth.sub, // forced
      subject: body.subject,
      description: body.description,
      category: body.category === 'feedback' ? 'feedback' : 'support',
      priority: ['low', 'medium', 'high'].includes(body.priority as string) ? body.priority : 'medium',
    })
    .select()
    .single();

  if (error || !data) {
    console.error('[portal/tickets POST] failed:', error);
    return corsJson(req, { error: 'Could not create ticket.' }, { status: 500 });
  }
  return corsJson(req, { ticket: data });
}
