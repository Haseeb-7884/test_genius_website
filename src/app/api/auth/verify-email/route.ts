import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { consumeEmailToken } from '../../../../lib/auth/emailTokens';
import { makeLimiter, getClientIp } from '../../../../lib/auth/rateLimit';

const limited = makeLimiter(15 * 60 * 1000, 20);

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

// POST (not GET) on purpose: mail scanners (Outlook SafeLinks, Gmail, antivirus)
// "click" every link in an email with a plain GET to check it. If this were a
// GET route, the scanner would burn the single-use token before the person
// ever clicked. The emailed link opens the portal page, whose JavaScript
// (which scanners don't run) posts the token here.
export async function POST(req: NextRequest) {
  if (limited(getClientIp(req))) {
    return corsJson(req, { error: 'Too many attempts. Please wait a few minutes and try again.' }, { status: 429 });
  }

  let body: { token?: unknown };
  try { body = await req.json(); } catch { return corsJson(req, { error: 'Invalid request body.' }, { status: 400 }); }
  if (typeof body.token !== 'string') return corsJson(req, { error: 'Invalid or expired link.' }, { status: 400 });

  try {
    const userId = await consumeEmailToken(body.token, 'verify');
    if (!userId) return corsJson(req, { error: 'This confirmation link is invalid or has expired.' }, { status: 400 });

    const supabase = createAdminClient();
    const { error } = await supabase
      .from('users')
      .update({ email_verified_at: new Date().toISOString() })
      .eq('id', userId);
    if (error) {
      console.error('[auth/verify-email] update failed:', error.code);
      return corsJson(req, { error: 'This confirmation link is invalid or has expired.' }, { status: 400 });
    }
    return corsJson(req, { ok: true });
  } catch (err) {
    console.error('[auth/verify-email] unexpected failure:', (err as Error)?.name);
    return corsJson(req, { error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
