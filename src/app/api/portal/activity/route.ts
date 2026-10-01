import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../lib/auth/portalUser';

// ── Phase 4: mirrors logActivity() / fetchActivityByUser() ───────────────
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('user_id', auth.sub)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[portal/activity GET] failed:', error);
    return corsJson(req, { error: 'Could not load activity.' }, { status: 500 });
  }
  return corsJson(req, { activity: data || [] });
}

interface Body {
  action?: unknown;
  description?: unknown;
  metadata?: unknown;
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
  if (typeof body.action !== 'string' || typeof body.description !== 'string') {
    return corsJson(req, { error: 'action and description are required.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from('activity_logs').insert({
    user_id: auth.sub, // forced
    action: body.action,
    description: body.description,
    metadata: body.metadata && typeof body.metadata === 'object' ? body.metadata : null,
  });

  if (error) {
    // Matches logActivity()'s own behavior in db.ts — logs and swallows
    // rather than failing the caller's larger action over a logging miss.
    console.error('[portal/activity POST] failed:', error);
  }
  return corsJson(req, { ok: true });
}
