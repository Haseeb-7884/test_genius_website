import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Category/subject pages switched from /categories/{uuid} and /subject/{uuid}
// to /categories/{slug} and /subject/{slug} for SEO (see the
// add_category_slugs migration). Any UUID link Google already indexed, or
// anyone has bookmarked, still needs to resolve — this 301s it to the new
// slug URL instead of 404ing. Only fires when the single path segment after
// /categories or /subject actually looks like a UUID, so ordinary slug
// requests never pay for the extra DB lookup below.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Keeps the Supabase session cookie fresh on every request — this is what
// makes server-side auth checks (like on the Subject page) reliable. Without
// this, a Server Component's auth.getUser() call can see a stale or expired
// session even when the user is genuinely logged in.
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const catMatch = pathname.match(/^\/categories\/([^/]+)$/);
  const subMatch = pathname.match(/^\/subject\/([^/]+)$/);
  const idMatch = catMatch || subMatch;

  if (idMatch && UUID_RE.test(idMatch[1])) {
    const lookupClient = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => request.cookies.getAll(), setAll() {} } }
    );
    const { data } = await lookupClient.from('categories').select('slug').eq('id', idMatch[1]).maybeSingle();
    if (data?.slug) {
      const target = catMatch ? `/categories/${data.slug}` : `/subject/${data.slug}`;
      return NextResponse.redirect(new URL(target, request.url), 301);
    }
    // No row for that id (deleted category) — fall through to the normal
    // page, which 404s via notFound() same as it always has.
  }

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
  // Anonymous visitors and bots (most traffic) have no login cookie, so there is
  // nothing to refresh — skip the work entirely for them.
  if (request.cookies.getAll().some((c) => c.name.startsWith('sb-'))) {
    await supabase.auth.getUser();
  }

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