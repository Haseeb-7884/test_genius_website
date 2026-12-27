import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest, type NextFetchEvent } from 'next/server';
import { classifyBot } from './src/lib/botDetect';
import { findSlugRedirect } from './src/lib/slugRedirects';

// Robots and AI agents never run the page's JavaScript, so the visitor tracker cannot see them.
// They are counted here instead: one tiny counter update per page they fetch (per day, per bot),
// sent after the response so the page is never slowed down. Real people are not logged here.
function logBotVisit(request: NextRequest, event: NextFetchEvent): void {
  try {
    if (process.env.NEXT_PUBLIC_TRAFFIC_TRACKING === 'off') return; // off switch (see lib/audience.ts)
    const { pathname } = request.nextUrl;
    if (request.method !== 'GET' || pathname.startsWith('/api/') || pathname.startsWith('/_next/')) return;
    // Client-side page changes in the browser (RSC requests) come from people already on the site.
    if (request.headers.get('rsc') || request.headers.get('next-router-prefetch')) return;
    const bot = classifyBot(request.headers.get('user-agent'));
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!bot || !url || !key) return;
    event.waitUntil(
      fetch(`${url}/rest/v1/rpc/tg_bot_hit`, {
        method: 'POST',
        headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_bot: bot.name, p_kind: bot.kind, p_path: pathname.slice(0, 200) }),
      }).then(() => undefined, () => undefined),
    );
  } catch { /* counting must never affect the page */ }
}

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
export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  logBotVisit(request, event);
  // A blog or job whose address was changed or deleted in the portal: 301 to its new home.
  const moved = await findSlugRedirect(pathname);
  if (moved) return NextResponse.redirect(new URL(moved, request.url), 301);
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
    // Paths that belong to the React portal (admin, login, register, quiz...) are left alone here;
    // next.config.ts forwards them to the portal.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|admin|enroller|dashboard|login|register|quiz|results|auth).*)',
  ],
};