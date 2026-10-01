import { NextRequest } from 'next/server';
import { corsJson } from './cors';
import { verifyPortalToken, PortalTokenPayload } from './portalToken';

// ── Shared guard for every /api/portal/* route ───────────────────────────
// Every route under /api/portal/* is a Phase 4 re-implementation of an
// operation that Supabase RLS used to gate on auth.uid() — see the
// _for_user migration (20261001000000_custom_auth_rpc_variants.sql) and the
// long comment in supabase/admin.ts. Since these routes use the service-role
// client (which bypasses RLS entirely), THIS check is the only thing
// standing between "my own data" and "anyone's data" — every route MUST
// call this first and use ONLY the returned `sub` as the acting user id,
// never a user id taken from the request body/query.
export async function requirePortalUser(
  req: NextRequest
): Promise<PortalTokenPayload | ReturnType<typeof corsJson>> {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (!token) {
    return corsJson(req, { error: 'Not authenticated.' }, { status: 401 });
  }
  const payload = verifyPortalToken(token);
  if (!payload) {
    return corsJson(req, { error: 'Session expired. Please sign in again.' }, { status: 401 });
  }
  return payload;
}

// Narrows the requirePortalUser() result down to the error-response branch,
// so callers can write:
//   const auth = await requirePortalUser(req);
//   if (isPortalAuthError(auth)) return auth;
export function isPortalAuthError(
  value: PortalTokenPayload | ReturnType<typeof corsJson>
): value is ReturnType<typeof corsJson> {
  return !('sub' in value);
}
