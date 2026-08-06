// Public, cookie-free Supabase client — for Server Components that only read
// public data (categories, blogs, jobs, quiz stats) and don't need to know
// who's visiting.
//
// Why this exists: the cookie-aware client in ./server.ts calls
// `cookies()` from next/headers on every single invocation. In the App
// Router, touching cookies()/headers() anywhere in a route's render path
// forces that ENTIRE route into fully dynamic rendering — it silently
// overrides any `export const revalidate = ...` on the page, no matter how
// that page was configured. Every data-fetching function in data.ts was
// routed through the cookie-aware client, so home/blog/jobs/categories were
// all paying for a live Supabase round-trip (and a fresh serverless
// invocation) on every single visitor, even though several of those pages
// had revalidate=300 explicitly set — that revalidate was never actually
// taking effect. This client has no cookies dependency at all, so pages
// that only use this one are free to be properly statically generated /
// ISR-cached as their revalidate export intends.
//
// Only use ./server.ts's createClient() where the route genuinely needs to
// know the visitor's identity (see getServerUser() in data.ts) — that one
// unavoidably stays dynamic, which is correct for that specific case.
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export async function createClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
}
