import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { signPortalToken } from '../../../../lib/auth/portalToken';
import { createEmailToken, verifyLink, UNVERIFIED_RETENTION_HOURS } from '../../../../lib/auth/emailTokens';
import { isMailConfigured, sendVerificationEmail } from '../../../../lib/email/mailer';

// ── Phase 2: custom registration endpoint ───────────────────────────────────
// Email/password only — Google sign-in creates its profile row itself, in
// authOptions.ts's signIn callback, not here. This route:
//   1. Validates input.
//   2. Rejects if the email already has a row in `users` (whichever system
//      created it — old Supabase Auth, or a previous custom registration).
//   3. Hashes the password with bcrypt (cost factor 12 — the Phase 1
//      migration's password_hash column is what stores this; it is NEVER
//      the plaintext password, and is never sent back in any response).
//   4. Inserts the row via the admin (service-role) client — see
//      supabase/admin.ts for exactly why this bypasses RLS on purpose and
//      what that means for every other read/write on this account going
//      forward (Phase 4's job).
// Same IP-based rate limiter pattern already used by /api/guest-practice
// and /api/question-comments — account creation is exactly the kind of
// endpoint a script will hammer if it isn't limited.
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX = 5; // registrations per IP per window

const rateLimitStore = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateLimitStore.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    rateLimitStore.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateLimitStore.set(ip, recent);
  return false;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(input: { name?: unknown; email?: unknown; password?: unknown }): string | null {
  if (typeof input.name !== 'string' || input.name.trim().length < 2) return 'Please enter your name.';
  if (input.name.trim().length > 80) return 'Name is too long.';
  if (typeof input.email !== 'string' || !EMAIL_RE.test(input.email.trim())) return 'Please enter a valid email address.';
  if (typeof input.password !== 'string' || input.password.length < 8) return 'Password must be at least 8 characters.';
  if (input.password.length > 200) return 'Password is too long.';
  return null;
}

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return corsJson(
      req,
      { error: 'Too many registration attempts. Please wait a while and try again.' },
      { status: 429 }
    );
  }

  let body: { name?: unknown; email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }

  // Email/password signup is handled by Supabase Auth (confirmation email,
  // resend and reset included). This route must never become a back door
  // that creates a ready-to-use account WITHOUT email confirmation, so
  // unless real mail is configured it refuses outright instead of
  // auto-verifying.
  if (!isMailConfigured()) {
    return corsJson(req, { error: 'Sign up here is unavailable. Please use the Register page.' }, { status: 503 });
  }

  const validationError = validate(body);
  if (validationError) return corsJson(req, { error: validationError }, { status: 400 });

  const name = (body.name as string).trim();
  const email = (body.email as string).trim().toLowerCase();
  const password = body.password as string;

  // `stage` + `ref`: a short, non-sensitive reference (stage name + Postgres
  // error code / JS error name — never data, passwords or tokens) returned
  // with 500s so a failure can be diagnosed from the browser alone, without
  // digging through server logs. Safe to remove once signup is stable.
  let stage = 'init';

  try {
    stage = 'client';
    const supabase = createAdminClient();

    stage = 'purge';
    // Housekeeping first: drop signups that were never confirmed within 24h.
    // This is what frees an email address whose owner never clicked the link,
    // so they can sign up again. Best-effort — a failure here must never block
    // a real signup.
    try {
      const { error: purgeError } = await supabase.rpc('purge_unverified_users', { p_older_than_hours: UNVERIFIED_RETENTION_HOURS });
      if (purgeError) console.error('[auth/register] purge skipped:', purgeError.code, purgeError.message);
    } catch (purgeErr) {
      console.error('[auth/register] purge threw:', (purgeErr as Error)?.message);
    }

    stage = 'lookup';
    const { data: existing, error: findError } = await supabase
      .from('users')
      .select('id, email_verified_at, password_hash')
      .eq('email', email)
      .maybeSingle();

    if (findError) {
      console.error('[auth/register] lookup failed:', findError);
      return corsJson(req, { error: 'Something went wrong. Please try again.' }, { status: 500 });
    }
    if (existing) {
      // Deliberately NOT re-using/overwriting the pending row with a new
      // password: that would let a stranger pre-set the password on an
      // address they don't own, then wait for the real owner to confirm it.
      if (existing.password_hash && !existing.email_verified_at) {
        return corsJson(
          req,
          { error: 'This email already has a signup waiting for confirmation. Check your inbox (and spam), or open the confirmation page and press Resend. Unconfirmed signups are removed after 24 hours.' },
          { status: 409 }
        );
      }
      return corsJson(req, { error: 'An account with this email already exists. Try signing in instead.' }, { status: 409 });
    }

    stage = 'hash';
    const passwordHash = await bcrypt.hash(password, 12);

    stage = 'insert';
    const { data: inserted, error: insertError } = await supabase
      .from('users')
      .insert({
        name,
        email,
        password_hash: passwordHash,
        role: 'student',
        // Unverified until they click the emailed link — login is blocked
        // until then (see login/route.ts). SAFETY NET: if SMTP isn't
        // configured on this deployment yet, nobody could ever verify, so
        // the account is auto-verified instead of being locked out forever.
        email_verified_at: isMailConfigured() ? null : new Date().toISOString(),
      })
      .select('id, name, email, role, created_at')
      .single();

    if (insertError || !inserted) {
      // Server log only (code/message/details/hint — no password or token in
      // any of these); the client just gets the generic message.
      console.error('[auth/register] insert failed:', {
        code: insertError?.code, message: insertError?.message, details: insertError?.details, hint: insertError?.hint,
      });
      return corsJson(
        req,
        { error: 'Could not create your account. Please try again.', ref: `REG-INSERT-${insertError?.code || 'NOROW'}` },
        { status: 500 }
      );
    }

    stage = 'post-insert';
    if (isMailConfigured()) {
      // No token returned — the person must confirm their email first. The
      // account row already exists at this point, so nothing below may turn
      // into a "could not create your account" error: a failed token/email
      // step is logged, and the check-email page's Resend button recovers.
      try {
        const verifyToken = await createEmailToken(inserted.id, 'verify');
        if (verifyToken) {
          await sendVerificationEmail(inserted.email, inserted.name, verifyLink(verifyToken));
        }
      } catch (mailErr) {
        console.error('[auth/register] verification email step failed:', (mailErr as Error)?.message);
      }
      return corsJson(req, {
        ok: true,
        needsVerification: true,
        user: { id: inserted.id, name: inserted.name, email: inserted.email, role: inserted.role, created_at: inserted.created_at },
      });
    }

    // Mail not configured — log straight in, same as before.
    const token = signPortalToken({ sub: inserted.id, email: inserted.email, role: inserted.role });
    return corsJson(req, {
      ok: true,
      token,
      user: { id: inserted.id, name: inserted.name, email: inserted.email, role: inserted.role, created_at: inserted.created_at },
    });
  } catch (err) {
    console.error('[auth/register] unexpected failure at', stage, ':', (err as Error)?.name, (err as Error)?.message);
    return corsJson(
      req,
      { error: 'Could not create your account. Please try again.', ref: `REG-EXC-${stage}-${(err as Error)?.name || 'Error'}` },
      { status: 500 }
    );
  }
}
