import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { verifyPortalToken } from '../../../../lib/auth/portalToken';

// ── Session check for the React portal ───────────────────────────────────
// The portal has a portalToken (from /api/auth/login or /api/auth/register)
// sitting in sessionStorage, not a cookie — so on app load it calls this
// with `Authorization: Bearer <token>` to (a) confirm the token is still
// valid and (b) get a FRESH copy of the user row, since role/is_suspended
// could have changed since the token was issued and the token itself only
// carries what it had at sign-in time.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return corsJson(req, { error: 'Not authenticated.' }, { status: 401 });
  }

  const payload = verifyPortalToken(token);
  if (!payload) {
    return corsJson(req, { error: 'Session expired. Please sign in again.' }, { status: 401 });
  }

  try {
    const supabase = createAdminClient();
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, role, is_suspended, created_at')
      .eq('id', payload.sub)
      .maybeSingle();

    if (error) {
      console.error('[auth/me] lookup failed:', error);
      return corsJson(req, { error: 'Something went wrong. Please try again.' }, { status: 500 });
    }
    if (!user || user.is_suspended) {
      return corsJson(req, { error: 'This account is no longer available.' }, { status: 401 });
    }

    return corsJson(req, {
      user: { id: user.id, name: user.name, email: user.email, role: user.role, created_at: user.created_at },
    });
  } catch (err) {
    console.error('[auth/me] unexpected failure:', err);
    return corsJson(req, { error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
