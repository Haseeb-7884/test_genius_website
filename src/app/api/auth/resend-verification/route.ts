import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { createEmailToken, issuedRecently, verifyLink } from '../../../../lib/auth/emailTokens';
import { makeLimiter, getClientIp } from '../../../../lib/auth/rateLimit';
import { sendVerificationEmail } from '../../../../lib/email/mailer';

const limited = makeLimiter(15 * 60 * 1000, 8);

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

// Always answers the same generic success, whether or not the address has an
// account (or is already verified) — so this can't be used to discover which
// emails are registered.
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
      .select('id, name, email, password_hash, email_verified_at')
      .eq('email', email)
      .maybeSingle();

    if (user && user.password_hash && !user.email_verified_at && !(await issuedRecently(user.id, 'verify'))) {
      const token = await createEmailToken(user.id, 'verify');
      if (token) {
        await sendVerificationEmail(user.email, user.name, verifyLink(token));
      }
    }
    return corsJson(req, { ok: true });
  } catch (err) {
    console.error('[auth/resend-verification] unexpected failure:', err);
    return corsJson(req, { error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
