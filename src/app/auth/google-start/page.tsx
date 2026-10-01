'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { isAllowedOrigin } from '../../../lib/auth/cors';

// ── Google OAuth bridge, step 1 of 3 ──────────────────────────────────────
// The React portal is a different origin, so it can't call next-auth/react's
// signIn() itself (that needs to run same-origin, with this app's own CSRF
// cookie). Instead the portal does a full-page navigation to this page —
// `${websiteBase}/auth/google-start?portalOrigin=<portal's own origin>` —
// and THIS page (running on the website's own domain) kicks off the real
// NextAuth Google flow. That's also the entire reason this whole bridge
// exists: redirecting through the website's own domain, not a Supabase
// hosted URL, is what makes Google show "TestGenius" + the app icon instead
// of the raw supabase.co project URL (see authOptions.ts's header comment).
//
// portalOrigin rides along inside the NextAuth `callbackUrl` (as its own
// query param) so step 2 (portal-bridge) knows which origin to hand the
// finished token back to. It's re-validated there against the same
// allow-list — never trust it just because it round-tripped through here.
function GoogleStartInner() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const portalOrigin = searchParams.get('portalOrigin') || '';
    if (!isAllowedOrigin(portalOrigin)) {
      setError('This sign-in link is not valid for this app.');
      return;
    }
    const callbackUrl = `/auth/portal-bridge?portalOrigin=${encodeURIComponent(portalOrigin)}`;
    signIn('google', { callbackUrl });
  }, [searchParams]);

  return (
    <div style={{ textAlign: 'center' }}>
      {error ? (
        <p style={{ color: '#dc2626', fontSize: 14 }}>{error}</p>
      ) : (
        <p style={{ fontSize: 14 }}>Redirecting to Google…</p>
      )}
    </div>
  );
}

// useSearchParams() opts the page out of static prerendering unless wrapped
// in its own Suspense boundary — without this, `next build` fails trying to
// prerender this route at build time (it has no server data to prerender
// anyway; this page only ever runs client-side after a real navigation).
export default function GoogleStartPage() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'system-ui, sans-serif', color: '#334155', background: '#f8fafc',
    }}>
      <Suspense fallback={<p style={{ fontSize: 14 }}>Redirecting to Google…</p>}>
        <GoogleStartInner />
      </Suspense>
    </div>
  );
}
