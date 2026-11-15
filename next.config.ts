// Full replacement for next.config.ts

import type { NextConfig } from "next";

const REACT_APP = 'https://testgenius-portal.netlify.app';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },

  // Basic security headers (safe defaults — no CSP yet, since a strict one can break
  // AdSense, Google sign-in, Cloudinary and Next's inline scripts).
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
      ],
    }, {
      // These two list pages read ?search/?sort/?page, so Next renders them per request.
      // Let Netlify's CDN reuse each URL's HTML for 10 minutes so bots and repeat
      // visitors don't each run a server function (saves compute credits).
      source: '/categories/:path*',
      headers: [{ key: 'Netlify-CDN-Cache-Control', value: 'public, s-maxage=600, stale-while-revalidate=3600' }],
    }, {
      source: '/categories',
      headers: [{ key: 'Netlify-CDN-Cache-Control', value: 'public, s-maxage=600, stale-while-revalidate=3600' }],
    }];
  },

  // Real redirects — the browser's address bar genuinely updates to show
  // the React app's URL, unlike rewrites (which disguise the URL and keep
  // showing the Next.js domain). permanent: false = a temporary (307)
  // redirect, correct here since this isn't "this URL moved forever",
  // just cross-app navigation.
  async redirects() {
    // Delinked: while the master switch is off (see lib/siteConfig.ts), this
    // site does NOT forward any path to the React portal.
    // Exception: typing testgenius.pk/login always opens the portal's login
    // page (a shortcut for staff; no link to it is shown anywhere on the site).
    // Permanent (301) redirect for a mistyped blog slug ("criterta").
    const slugFix = { source: '/blog/pm-youth-chromebook-scheme-criterta-2026', destination: '/blog/pm-youth-chromebook-scheme-criteria-2026', permanent: true };
    // /privacy-policy is the URL AdSense/Google look for — one page, one address (301 to /privacy).
    const privacyAlias = { source: '/privacy-policy', destination: '/privacy', permanent: true };
    // Deleted article that Google still had indexed -> permanent redirect to the live article on the same topic.
    const honhaarFix = { source: '/blog/cm-punjab-honhaar-scholarship-2026', destination: '/blog/cm-punjab-honhaar-scholarship-eligibility-2026', permanent: true };
    const loginShortcut = { source: '/login', destination: `${REACT_APP}/login`, permanent: false };
    if (process.env.NEXT_PUBLIC_PORTAL_LINKS_ENABLED !== 'true') return [slugFix, honhaarFix, privacyAlias, loginShortcut];
    return [
      slugFix,
      honhaarFix,
      privacyAlias,
      loginShortcut,
      { source: '/admin', destination: `${REACT_APP}/admin`, permanent: false },
      { source: '/admin/:path*', destination: `${REACT_APP}/admin/:path*`, permanent: false },
      { source: '/enroller', destination: `${REACT_APP}/enroller`, permanent: false },
      { source: '/enroller/:path*', destination: `${REACT_APP}/enroller/:path*`, permanent: false },
      { source: '/dashboard', destination: `${REACT_APP}/dashboard`, permanent: false },
      { source: '/dashboard/:path*', destination: `${REACT_APP}/dashboard/:path*`, permanent: false },
      { source: '/register', destination: `${REACT_APP}/register`, permanent: false },
      { source: '/quiz/:path*', destination: `${REACT_APP}/quiz/:path*`, permanent: false },
      { source: '/results/:path*', destination: `${REACT_APP}/results/:path*`, permanent: false },
      // Only these two /auth paths belong to the portal (its own
      // AuthCallback.tsx / GoogleCallback.tsx pages) — NOT a blanket
      // /auth/:path* catch-all. This app's own /auth/google-start and
      // /auth/portal-bridge routes (the OAuth bridge — see those routes'
      // own comments) must be served by THIS app, never forwarded away. A
      // wildcard rule here previously caught them too and silently
      // redirected Google login to the portal, where neither route exists
      // (404) — that was the actual bug, not any env var.
      { source: '/auth/callback', destination: `${REACT_APP}/auth/callback`, permanent: false },
      { source: '/auth/google-callback', destination: `${REACT_APP}/auth/google-callback`, permanent: false },
    ];
  },
};

export default nextConfig;