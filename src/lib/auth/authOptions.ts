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
        .select('id, name, email, role, is_suspended, password_hash')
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

      const supabase = createAdminClient();
      const { data: existing, error: findError } = await supabase
        .from('users')
        .select('id, role, is_suspended')
        .eq('email', user.email.trim().toLowerCase())
        .maybeSingle();

      if (findError) { console.error('[auth] google sign-in lookup failed:', findError); return false; }

      if (existing) {
        // Matches an existing row, whichever system created it (old
        // Supabase-Auth signup, an earlier custom-system registration, or
        // a previous Google sign-in) — same person, same profile, just
        // logging in. Block if that account was suspended.
        if (existing.is_suspended) return false;
        user.id = existing.id;
        (user as { role?: string }).role = existing.role;
        return true;
      }

      // Brand new person, first time via Google — create the profile row.
      // password_hash stays NULL (this account can only ever sign in via
      // Google unless they separately set a password later); email_verified_at
      // is set immediately since Google has already verified this address.
      const { data: created, error: insertError } = await supabase
        .from('users')
        .insert({
          name: user.name || user.email.split('@')[0],
          email: user.email.trim().toLowerCase(),
          role: 'student',
          email_verified_at: new Date().toISOString(),
        })
        .select('id, role')
        .single();

      if (insertError || !created) {
        // Someone else created this exact email in the window between our
        // lookup above and this insert — a genuine race (two tabs/devices
        // signing up at once), or a leftover trigger from the old system
        // still inserting a bare `users` row for new signups. Either way,
        // a duplicate-email failure here just means the row DOES now exist
        // — re-fetch it and log in rather than hard-failing the whole
        // sign-in with an unexplained "Access Denied" (postgres unique
        // violation is error code 23505). Any OTHER kind of insert failure
        // (DB down, bad connection, etc.) still fails closed as before.
        if (insertError?.code === '23505') {
          const { data: retryExisting, error: retryError } = await supabase
            .from('users')
            .select('id, role, is_suspended')
            .eq('email', user.email.trim().toLowerCase())
            .maybeSingle();
          if (!retryError && retryExisting && !retryExisting.is_suspended) {
            user.id = retryExisting.id;
            (user as { role?: string }).role = retryExisting.role;
            return true;
          }
        }
        console.error('[auth] google sign-in profile create failed:', insertError);
        return false;
      }
      user.id = created.id;
      (user as { role?: string }).role = created.role;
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
