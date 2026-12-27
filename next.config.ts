// Full replacement for next.config.ts

import type { NextConfig } from "next";

// The React portal's address. Set PORTAL_URL on the host to move the portal (e.g. https://portal.testgenius.pk).
const REACT_APP = (process.env.PORTAL_URL || 'https://portal.testgenius.pk').replace(/\/$/, '');

// Content-Security-Policy: only the services this site really uses (Google
// AdSense/Analytics/Sign-in, Supabase, EmailJS, Cloudinary) may load or connect.
// 'unsafe-inline' is needed for Next.js's own inline scripts and for AdSense.
// If something ever breaks, set CSP_REPORT_ONLY=1 in the host's environment variables and redeploy: the
// policy then only logs warnings in the browser console instead of blocking.
const GOOGLE_ADS = 'https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.adtrafficquality.google https://partner.googleadservices.com https://www.googleadservices.com https://fundingchoicesmessages.google.com';
// Self-hosted Supabase: allow its address (and its websocket form) from the env setting.
const SUPABASE_ORIGIN = (() => { try { return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : ''; } catch { return ''; } })();
const SUPABASE_WS = SUPABASE_ORIGIN ? SUPABASE_ORIGIN.replace(/^http/, 'ws') : '';
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://accounts.google.com ${GOOGLE_ADS}`,
  "style-src 'self' 'unsafe-inline' https://accounts.google.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${SUPABASE_ORIGIN} ${SUPABASE_WS} https://*.supabase.co wss://*.supabase.co https://api.emailjs.com https://res.cloudinary.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://accounts.google.com ${GOOGLE_ADS}`,
  `frame-src https://accounts.google.com ${GOOGLE_ADS}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');
const CSP_HEADER = process.env.CSP_REPORT_ONLY === '1' ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy';

const nextConfig: NextConfig = {
  // Always put the title, description and canonical in the <head> of the first HTML (no "streamed"
  // metadata at the end of the page), for every visitor and crawler, so search engines never miss them.
  htmlLimitedBots: /.*/,
  // Keep the browser console clean in production: console.log/debug are removed (errors, warnings and
  // info stay, and nothing sensitive is logged). Source maps are never published, and the X-Powered-By header is off.
  compiler: { removeConsole: { exclude: ['error', 'warn', 'info'] } },
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },

  // Security headers, including the Content-Security-Policy above.
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: CSP_HEADER, value: CSP },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
      ],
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
    // Deleted / merged articles: a true 301 (statusCode) to the page that replaced them.
    // Chromebook: the keeper is the "criteria" slug; the mistyped "criterta" duplicate was deleted.
    const slugFix = { source: '/blog/pm-youth-chromebook-scheme-criterta-2026', destination: '/blog/pm-youth-chromebook-scheme-criteria-2026', statusCode: 301 as const };
    // Older address of the same article, still linked from outside (Search Console 404, Dec 2026).
    const chromebookOld = { source: '/blog/pm-youth-chromebook-scheme-2026', destination: '/blog/pm-youth-chromebook-scheme-criteria-2026', statusCode: 301 as const };
    // Honhaar: duplicate article deleted; the keeper is cm-punjab-honhaar-scholarship-2026.
    const honhaarDup = { source: '/blog/cm-punjab-honhaar-scholarship-eligibility-2026', destination: '/blog/cm-punjab-honhaar-scholarship-2026', statusCode: 301 as const };
    // NTS December guide merged into its job post (20 Dec 2026) and deleted.
    const ntsGuideMerged = { source: '/blog/nts-jobs-december-2026-guide-eligibility-apply', destination: '/jobs/nts-jobs-december-2026-4-posts-apply-by-23-december', statusCode: 301 as const };
    // /privacy-policy is the URL AdSense/Google look for — one page, one address (301 to /privacy).
    // Old MacBook / laptop scheme addresses (client report 27 Dec 2026: returning 404) -> the current MacBook guide.
    const laptopOld = { source: '/blog/pm-laptop-scheme-macbook-students-2026', destination: '/blog/maryam-nawaz-macbook-for-students-cm-punjab-laptop-scheme-2026', statusCode: 301 as const };
    const laptopApply = { source: '/blog/pm-laptop-scheme-apply-online-2026', destination: '/blog/maryam-nawaz-macbook-for-students-cm-punjab-laptop-scheme-2026', statusCode: 301 as const };
    // Deleted posts found in the visitor log (27 Dec 2026), sent to the closest live page.
    const laptopGuide = { source: '/blog/pm-laptop-scheme-2026-complete-guide', destination: '/blog/maryam-nawaz-macbook-for-students-cm-punjab-laptop-scheme-2026', statusCode: 301 as const };
    const armyJob = { source: '/jobs/pakistan-army-soldier-jobs-2026-sepoy-clerk-military-police', destination: '/jobs', statusCode: 301 as const };
    const privacyAlias = { source: '/privacy-policy', destination: '/privacy', permanent: true };
    // Same for the Terms page: /terms-and-conditions (a common guess) lands on /terms.
    const termsAlias = { source: '/terms-and-conditions', destination: '/terms', permanent: true };
    // Empty duplicate subject record: the real General Knowledge subject is general-knowledge-2.
    const gkFix = { source: '/subject/general-knowledge', destination: '/subject/general-knowledge-2', permanent: true };
    const loginShortcut = { source: '/login', destination: `${REACT_APP}/login`, permanent: false };
    if (process.env.NEXT_PUBLIC_PORTAL_LINKS_ENABLED !== 'true') return [slugFix, chromebookOld, honhaarDup, ntsGuideMerged, laptopOld, laptopApply, laptopGuide, armyJob, gkFix, privacyAlias, termsAlias, loginShortcut];
    return [
      slugFix,
      chromebookOld,
      honhaarDup,
      ntsGuideMerged,
      laptopOld,
      laptopApply,
      laptopGuide,
      armyJob,
      gkFix,
      termsAlias,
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