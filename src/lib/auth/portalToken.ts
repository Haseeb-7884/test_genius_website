import jwt from 'jsonwebtoken';

// ── Token issued to the React portal (a separate origin, not this Next.js
// app) after a successful login/register/Google sign-in ──────────────────
// NextAuth's own session is an httpOnly cookie scoped to THIS domain — no
// use to a different-origin SPA. Instead, the portal gets a small, plain
// signed JWT back in a JSON response body, stores it itself (sessionStorage,
// same pattern it already uses for its Supabase session — see
// AuthContext.tsx), and sends it back as `Authorization: Bearer <token>` on
// its own API calls. Deliberately a SEPARATE secret from NEXTAUTH_SECRET —
// this token has a different audience (the portal) and a different,
// narrower payload (just id/email/role), so reusing NextAuth's own signing
// key would blur two things that should stay independent.
//
// PORTAL_TOKEN_SECRET must be set as its own env var — falls back to
// NEXTAUTH_SECRET only so local dev doesn't hard-fail before it's
// explicitly configured; set the real one before relying on this in
// production.
const SECRET = process.env.PORTAL_TOKEN_SECRET || process.env.NEXTAUTH_SECRET || '';
const EXPIRES_IN = '30d'; // matches how long a browser session realistically lasts for this kind of app

export interface PortalTokenPayload {
  sub: string; // users.id
  email: string;
  role: string;
}

export function signPortalToken(payload: PortalTokenPayload): string {
  if (!SECRET) throw new Error('PORTAL_TOKEN_SECRET (or NEXTAUTH_SECRET) is not set.');
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
}

export function verifyPortalToken(token: string): PortalTokenPayload | null {
  if (!SECRET) return null;
  try {
    return jwt.verify(token, SECRET) as unknown as PortalTokenPayload;
  } catch {
    return null;
  }
}
