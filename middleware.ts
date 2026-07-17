import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Keeps the Supabase session cookie fresh on every request — this is what
// makes server-side auth checks (like on the Subject page) reliable. Without
// this, a Server Component's auth.getUser() call can see a stale or expired
// session even when the user is genuinely logged in.
export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
        },
      },
    }
  );

  // Required — this actually refreshes the session; without calling it,
  // the cookie handling above never triggers.
  await supabase.auth.getUser();

  return supabaseResponse;
}

export const config = {
  matcher: [
    // Netlify runs middleware BEFORE evaluating netlify.toml redirects —
    // the opposite of what you'd expect in standalone Next.js. Without
    // these exclusions, middleware intercepts requests meant for the React
    // app (login, register, admin, etc.) before the redirect rule ever
    // gets a chance to forward them there, causing a 404 instead.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|admin|enroller|dashboard|login|register|quiz|results|auth).*)',
  ],
};