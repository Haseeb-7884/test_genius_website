import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { createEmailToken, issuedRecently, resetLink } from '../../../../lib/auth/emailTokens';
import { makeLimiter, getClientIp } from '../../../../lib/auth/rateLimit';
import { sendPasswordResetEmail } from '../../../../lib/email/mailer';

const limited = makeLimiter(15 * 60 * 1000, 8);

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

// Same generic success whether or not the account exists. Only accounts that
// actually have a password here (password_hash) get an email; legacy Supabase
// Auth accounts are handled by the portal's own Supabase reset call, and
// Google-only accounts have no password to reset.
export async function POST(req: NextRequest) {
  if (limited(getClientIp(req))) {
    return corsJson(req, { error: 'Too many requests. Please wait a few minutes and try again.' }, { status: 429 });
  }

  let body: { email?: unknown };
  try { body = await req.json(); } catch { return corsJson(req, { error: 'Invalid request body.' }, { status: 400 }); }
  if (typeof body.email !== 'string') return corsJson(req, { error: 'Email is required.' }, { status: 400 });
  const email = body.email.trim().toLowerCase();

  try {
    const supabase = createAdminClient();
    const { data: user } = await supabase
      .from('users')
      .select('id, name, email, password_hash, is_suspended')
      .eq('email', email)
      .maybeSingle();

    if (user && user.password_hash && !user.is_suspended && !(await issuedRecently(user.id, 'reset'))) {
      const token = await createEmailToken(user.id, 'reset');
      if (token) {
        await sendPasswordResetEmail(user.email, user.name, resetLink(token));
      }
    }
    return corsJson(req, { ok: true });
  } catch (err) {
    console.error('[auth/forgot-password] unexpected failure:', err);
    return corsJson(req, { error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
