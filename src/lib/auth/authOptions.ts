import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import bcrypt from 'bcryptjs';
import { createAdminClient } from '../supabase/admin';

// ── Phase 2: NextAuth configuration ─────────────────────────────────────────
// Session strategy is JWT (not "database") — NextAuth's database session
// adapters assume tables it manages itself; this project's `users` table
// predates NextAuth and has its own shape/meaning (role, is_suspended,
// etc. — see the RLS/auth.uid() note in supabase/admin.ts), so sessions are
// self-contained signed JWTs instead. That means every read this app does
// on behalf of a logged-in custom-auth user must go through code that
// trusts THIS JWT's contents, not Postgres RLS — see admin.ts for why.
//
// Two providers:
//  - Credentials (email/password) — the bcrypt-hashed password_hash column
//    added in the Phase 1 migration. This alone does not touch Google
//    branding at all; it's the plain email/password path.
//  - Google — deliberately built with NextAuth's own OAuth handling (NOT
//    Supabase's hosted GoTrue redirect), so the redirect_uri Google sees is
//    this app's own domain (`<site>/api/auth/callback/google`), which is
//    what actually lets Google show "TestGenius" + your icon instead of
//    the raw supabase.co project URL — see the correction in chat for why
//    this (not a paid Supabase feature) is the real fix. Wrapped in an
//    `if` below so the app doesn't crash before GOOGLE_CLIENT_ID/
//    GOOGLE_CLIENT_SECRET exist yet (Phase 2 next step).
const providers: NextAuthOptions['providers'] = [
  CredentialsProvider({
    name: 'Credentials',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null;

      const supabase = createAdminClient();
      const { data: user, error } = await supabase
        .from('users')
        .select('id, name, email, role, is_suspended, password_hash, email_verified_at')
        .eq('email', credentials.email.trim().toLowerCase())
        .maybeSingle();

      if (error) { console.error('[auth] credentials lookup failed:', error); return null; }
      // No row, or this row was never given a password_hash (e.g. it's a
      // Supabase-Auth-only account that's never registered through the new
      // system, or a Google-only account here) — reject either way rather
      // than telling a bot/attacker which one it was.
      if (!user || !user.password_hash) return null;
      if (user.is_suspended) return null;

      const valid = await bcrypt.compare(credentials.password, user.password_hash);
      if (!valid) return null;
      // Same rule as /api/auth/login: no session until the email is confirmed.
      if (!user.email_verified_at) return null;

      return { id: user.id, name: user.name, email: user.email, role: user.role };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

export const authOptions: NextAuthOptions = {
  providers,
  session: { strategy: 'jwt' },
  // No custom `pages.signIn` — per the pivot to reusing the React portal's
  // existing UI, this Next.js app no longer hosts any login/register pages
  // of its own (the earlier /account/login and /account/register pages were
  // deleted). The portal talks to this app only via the JSON API routes
  // (/api/auth/login, /api/auth/register, /api/auth/me — see portalToken.ts)
  // and, later, a Google OAuth bridge (Phase 6) — nothing here should ever
  // need to redirect a browser to a sign-in page ON THIS domain. Leaving
  // this unset just falls back to NextAuth's own default page, which stays
  // dormant and unlinked either way.
  callbacks: {
    // Runs on every sign-in (credentials AND Google). For Google
    // specifically, this is where a `users` row gets created/matched by
    // email the first time someone uses Google here — see the long
    // comment below signIn() for the exact reasoning on the
    // already-has-an-account-via-old-system case.
    async signIn({ user, account }) {
      if (account?.provider !== 'google') return true;
      if (!user.email) return false;

      const email = user.email.trim().toLowerCase();
      const supabase = createAdminClient();

      // Rewritten after a real production incident: the previous version
      // did a SELECT (does this email exist?) then, only if not,  a plain
      // INSERT. That left a real race window — if anything else (the old
      // system, a second concurrent sign-in, a leftover DB trigger) created
      // the same email between those two calls, the INSERT hit the `email`
      // unique constraint and failed, and the whole sign-in was rejected
      // with an unexplained "Access Denied". A follow-up patch only caught
      // that one specific error code, which still wasn't enough — other
      // transient failures hit the same dead end.
      //
      // This version is a single atomic step instead: upsert with
      // `ignoreDuplicates: true` (ON CONFLICT (email) DO NOTHING), which
      // either creates the row or silently no-ops if it already exists —
      // it NEVER overwrites an existing user's role/profile either way.
      // Then ALWAYS do one plain SELECT as the single source of truth for
      // who to actually log in, regardless of whether the upsert just
      // created the row, found it already there, or even itself reported
      // an error (e.g. a transient timeout) — as long as the row exists by
      // the time the SELECT runs, sign-in still succeeds. Only an actual
      // missing row after all of this fails closed.
      const { error: upsertError } = await supabase
        .from('users')
        .upsert(
          {
            name: user.name || email.split('@')[0],
            email,
            role: 'student',
            email_verified_at: new Date().toISOString(),
          },
          { onConflict: 'email', ignoreDuplicates: true }
        );
      if (upsertError) {
        // Don't fail closed yet — log it, but still check below whether the
        // row exists regardless (it may well already have, which is why
        // ignoreDuplicates skipped the write in the first place).
        console.error('[auth] google sign-in upsert warning (continuing to lookup):', upsertError);
      }

      const { data: row, error: findError } = await supabase
        .from('users')
        .select('id, role, is_suspended')
        .eq('email', email)
        .maybeSingle();

      if (findError || !row) {
        console.error('[auth] google sign-in: no user row found after upsert:', findError);
        return false;
      }
      if (row.is_suspended) return false;

      user.id = row.id;
      (user as { role?: string }).role = row.role;
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string | undefined;
      }
      return session;
    },
  },
};
