import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { consumeEmailToken } from '../../../../lib/auth/emailTokens';
import { makeLimiter, getClientIp } from '../../../../lib/auth/rateLimit';

const limited = makeLimiter(15 * 60 * 1000, 10);

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function POST(req: NextRequest) {
  if (limited(getClientIp(req))) {
    return corsJson(req, { error: 'Too many attempts. Please wait a few minutes and try again.' }, { status: 429 });
  }

  let body: { token?: unknown; password?: unknown };
  try { body = await req.json(); } catch { return corsJson(req, { error: 'Invalid request body.' }, { status: 400 }); }

  if (typeof body.token !== 'string' || typeof body.password !== 'string') {
    return corsJson(req, { error: 'Token and new password are required.' }, { status: 400 });
  }
  if (body.password.length < 8) return corsJson(req, { error: 'Password must be at least 8 characters.' }, { status: 400 });
  if (body.password.length > 200) return corsJson(req, { error: 'Password is too long.' }, { status: 400 });

  try {
    // Validate the password first, THEN spend the token — a too-short password
    // shouldn't burn the user's one-time link.
    const userId = await consumeEmailToken(body.token, 'reset');
    if (!userId) {
      return corsJson(req, { error: 'This reset link is invalid or has expired. Please request a new one.' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(body.password, 12);
    const supabase = createAdminClient();
    const { error } = await supabase
      .from('users')
      .update({
        password_hash: passwordHash,
        // Clicking an emailed link proves they own the address, so this also
        // counts as verifying it (otherwise an unverified user who resets
        // would still be blocked at login).
        email_verified_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      console.error('[auth/reset-password] update failed:', error);
      return corsJson(req, { error: 'Could not update your password. Please request a new link.' }, { status: 500 });
    }
    return corsJson(req, { ok: true });
  } catch (err) {
    console.error('[auth/reset-password] unexpected failure:', err);
    return corsJson(req, { error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
