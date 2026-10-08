import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { signPortalToken } from '../../../../lib/auth/portalToken';

// ── Email/password login for the React portal ───────────────────────────────
// Separate from NextAuth's own /api/auth/[...nextauth] credentials flow —
// that one sets an httpOnly cookie scoped to THIS domain, useless to a
// different-origin SPA. This route does the same bcrypt check but returns a
// portable JWT in the JSON body instead (see portalToken.ts), CORS-enabled
// for the portal's origin (see cors.ts).
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 10; // login attempts per IP per window — generous for
// a real person mistyping their password a few times, tight enough to blunt
// a credential-stuffing script.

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

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return corsJson(req, { error: 'Too many login attempts. Please wait a while and try again.' }, { status: 429 });
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }

  if (typeof body.email !== 'string' || typeof body.password !== 'string') {
    return corsJson(req, { error: 'Email and password are required.' }, { status: 400 });
  }
  const email = body.email.trim().toLowerCase();
  const password = body.password;

  try {
    const supabase = createAdminClient();
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, role, is_suspended, password_hash, email_verified_at, created_at')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      console.error('[auth/login] lookup failed:', error);
      return corsJson(req, { error: 'Something went wrong. Please try again.' }, { status: 500 });
    }

    // Same deliberately-generic error for "no such account" and "account
    // exists but has no password_hash" (e.g. a Google-only account, or an
    // old Supabase-Auth-only account never registered here) — don't tell a
    // caller which case it was.
    if (!user || !user.password_hash) {
      return corsJson(req, { error: 'Incorrect email or password.' }, { status: 401 });
    }
    if (user.is_suspended) {
      return corsJson(req, { error: 'This account has been suspended.' }, { status: 403 });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return corsJson(req, { error: 'Incorrect email or password.' }, { status: 401 });
    }

    // Checked only AFTER the password is correct, so this can't be used to
    // probe which emails exist — a wrong password still gets the generic error.
    if (!user.email_verified_at) {
      return corsJson(
        req,
        { error: 'Please confirm your email before logging in — check your inbox for the confirmation link.', code: 'EMAIL_NOT_VERIFIED' },
        { status: 403 }
      );
    }

    const token = signPortalToken({ sub: user.id, email: user.email, role: user.role });
    return corsJson(req, {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, created_at: user.created_at },
    });
  } catch (err) {
    console.error('[auth/login] unexpected failure:', err);
    return corsJson(req, { error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
