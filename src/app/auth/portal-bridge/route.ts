import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth/authOptions';
import { isAllowedOrigin } from '../../../lib/auth/cors';
import { signPortalToken } from '../../../lib/auth/portalToken';

// ── Google OAuth bridge, step 2 of 3 ──────────────────────────────────────
// NextAuth lands here (same-origin, via the callbackUrl set in
// google-start/page.tsx) right after a successful Google sign-in, with the
// fresh NextAuth session cookie already set on THIS domain. That cookie is
// useless to the portal directly (different origin, httpOnly, not
// readable there) — so this reads the session server-side, mints the SAME
// kind of portable JWT /api/auth/login issues, and hands it to the portal
// the only way a full-page redirect can: as a URL fragment on a page that
// belongs to the portal's own origin. A fragment (not a query string) so
// the token is never sent in a request line or appended to any server log.
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const portalOrigin = url.searchParams.get('portalOrigin') || '';

  if (!isAllowedOrigin(portalOrigin)) {
    // Nowhere safe to send this back to — fail closed on our own domain
    // rather than redirecting anywhere unvalidated.
    return NextResponse.json({ error: 'Invalid sign-in request.' }, { status: 400 });
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.redirect(`${portalOrigin}/auth/google-callback#error=${encodeURIComponent('Google sign-in failed. Please try again.')}`);
  }

  const token = signPortalToken({
    sub: session.user.id,
    email: session.user.email,
    role: (session.user.role as string) || 'student',
  });

  return NextResponse.redirect(`${portalOrigin}/auth/google-callback#token=${token}`);
}
