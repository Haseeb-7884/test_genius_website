import { NextResponse } from 'next/server';

// Gives the newsletter popup the (public) Google client ID at runtime. The value
// never changes between deploys, so the CDN keeps it for a day instead of running
// a server function on every page view (that was using Netlify credits).
export async function GET() {
  const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
  return NextResponse.json({ googleClientId }, {
    headers: {
      'Cache-Control': 'public, max-age=3600',
      'Netlify-CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=86400',
    },
  });
}
