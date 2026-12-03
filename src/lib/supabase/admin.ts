// ── Server-only Supabase client for the custom auth system ─────────────────
// SECURITY: this uses the Supabase SERVICE ROLE key, which bypasses Row
// Level Security entirely. It must NEVER be imported into any file that can
// end up in client-side JS (no 'use client' component, no code shared with
// the browser bundle) — only inside API routes / Server Actions / Server
// Components that run purely on the server. The env var it reads
// (SUPABASE_SERVICE_ROLE_KEY) is deliberately NOT prefixed with
// NEXT_PUBLIC_, so Next.js will refuse to inline it into client bundles —
// but that protection only holds if this file itself is never imported from
// client code, so be deliberate about where you import from here.
//
// WHY THIS EXISTS — read before using it for anything:
// Every existing table (users, attempts, certificates, attempt_answers,
// comments, question_comments, ...) has RLS policies keyed to
// `auth.uid() = <owner column>`, which only resolves correctly for a
// request carrying a real Supabase Auth session JWT. The custom auth system
// being built (NextAuth-based, see next steps) issues its OWN session
// tokens, not Supabase Auth ones — so for any user created/managed through
// the new system, `auth.uid()` will be NULL when that user's session is
// used with the normal anon/authenticated Supabase client, and every RLS
// policy above will correctly (and unhelpfully) deny access.
//
// The fix is NOT to weaken RLS. It's that server-side code using THIS
// client becomes the trust boundary instead: every read/write made through
// createAdminClient() must have its own authorization check written in
// application code (e.g. "does the NextAuth session's user id match the
// row being requested?") BEFORE the query runs, because the database will
// no longer do that check for these specific code paths. This client must
// only ever be reached from server code that has already verified who's
// asking — never exposed as a general-purpose "just use this instead of
// RLS" shortcut.
//
// SUPABASE_SERVICE_ROLE_KEY is not set in this environment yet — get it
// from Supabase Dashboard → Project Settings → API → service_role key, and
// add it as a server-only environment variable in whatever hosts this
// Next.js app (server environment variables, never committed to git, never
// placed in .env.local if that file is ever committed — confirm it's
// gitignored before adding a real secret to it).
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      'createAdminClient: missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. ' +
      'The custom auth system cannot run until SUPABASE_SERVICE_ROLE_KEY is set as a server-only env var.'
    );
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
