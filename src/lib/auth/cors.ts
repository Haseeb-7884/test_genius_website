import { NextRequest, NextResponse } from 'next/server';

// ── CORS for the portal → website auth API calls ────────────────────────────
// The React portal (portal.testgenius.pk, and localhost:5173 while
// Usman is testing locally) is a different origin from this Next.js site,
// so its browser-side fetch() calls to /api/auth/* need explicit CORS
// headers — without this the browser blocks the response before the
// portal's JS ever sees it, regardless of whether the request itself
// succeeded server-side.
//
// Allow-list, not a wildcard — these endpoints hash/verify real passwords
// and issue real session tokens, so only the specific origins that
// legitimately need to call them are allowed.
export const ALLOWED_ORIGINS = [
  'https://portal.testgenius.pk',
  'https://testgenius.pk',
  'https://www.testgenius.pk',
  'http://localhost:5173',
  'http://localhost:3000',
  ...(process.env.PORTAL_URL ? [process.env.PORTAL_URL.replace(/\/$/, '')] : []),
];

export function isAllowedOrigin(origin: string | null): boolean {
  return !!origin && ALLOWED_ORIGINS.includes(origin);
}

export function corsHeaders(req: NextRequest): Record<string, string> {
  const origin = req.headers.get('origin');
  const allowOrigin = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    // Every HTTP method any /api/portal/* or /api/auth/* route actually
    // uses — GET (most reads), POST (creates/actions), PATCH (profile
    // update), OPTIONS (preflight itself). A method missing here doesn't
    // error out visibly; the browser just silently blocks the real request
    // after a failed preflight, which is a nasty one to debug blind — found
    // this because it was still 'POST, OPTIONS' only from the earliest
    // routes, which would have quietly broken every GET/PATCH route added
    // since.
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    // Auth responses carry tokens and account state — never cache them in
    // the browser or any proxy, and never let a browser sniff the type.
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
}

export function corsJson(req: NextRequest, body: unknown, init?: { status?: number }): NextResponse {
  return NextResponse.json(body, { status: init?.status ?? 200, headers: corsHeaders(req) });
}

export function corsPreflight(req: NextRequest): NextResponse {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}
