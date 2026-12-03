import { NextResponse } from 'next/server';

// Gives the newsletter popup the (public) Google client ID at runtime. The value
// never changes between deploys, so browsers keep it for an hour.
export async function GET() {
  const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
  return NextResponse.json({ googleClientId }, {
    headers: {
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
