import { NextResponse } from 'next/server';

// Gives the newsletter popup the (public) Google client ID at runtime, so it does
// not depend on a build-time NEXT_PUBLIC_* variable.
export const dynamic = 'force-dynamic';

export async function GET() {
  const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
  return NextResponse.json({ googleClientId }, { headers: { 'cache-control': 'no-store' } });
}
