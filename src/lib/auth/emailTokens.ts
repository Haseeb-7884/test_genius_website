import { createHash, randomBytes } from 'crypto';
import { createAdminClient } from '../supabase/admin';

// One-time email tokens (verify / reset). Raw token goes in the emailed link
// only; the database keeps just its SHA-256 hash (see the migration).
export type TokenPurpose = 'verify' | 'reset';

// Both links expire after 5 minutes (security). Adjustable without a code
// change via EMAIL_LINK_TTL_MINUTES on the website host, clamped to 1..60.
const ttlMinutes = (() => {
  const n = Number(process.env.EMAIL_LINK_TTL_MINUTES);
  return Number.isFinite(n) && n >= 1 ? Math.min(60, Math.floor(n)) : 5;
})();
export const EMAIL_LINK_TTL_MINUTES = ttlMinutes;

// How long a signup that never confirmed its email is kept before it is
// deleted (see purge_unverified_users in the cleanup migration — same 24h).
export const UNVERIFIED_RETENTION_HOURS = 24;

const TTL_MS: Record<TokenPurpose, number> = {
  verify: ttlMinutes * 60 * 1000,
  reset: ttlMinutes * 60 * 1000,
};

// Minimum gap between two emails of the same kind to the same account —
// stops "Resend" / "Forgot password" being used to spam someone's inbox.
export const RESEND_COOLDOWN_MS = 60 * 1000;

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

/** True if a token of this kind was already issued for the user within the cooldown. */
export async function issuedRecently(userId: string, purpose: TokenPurpose): Promise<boolean> {
  const supabase = createAdminClient();
  const since = new Date(Date.now() - RESEND_COOLDOWN_MS).toISOString();
  const { count } = await supabase
    .from('auth_email_tokens')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('purpose', purpose)
    .gte('created_at', since);
  return (count || 0) > 0;
}

/** Creates a fresh token (invalidating any unused earlier ones of the same kind) and returns the RAW token. */
export async function createEmailToken(userId: string, purpose: TokenPurpose): Promise<string | null> {
  const supabase = createAdminClient();
  const now = new Date().toISOString();

  await supabase
    .from('auth_email_tokens')
    .update({ used_at: now })
    .eq('user_id', userId)
    .eq('purpose', purpose)
    .is('used_at', null);

  const raw = randomBytes(32).toString('hex');
  const { error } = await supabase.from('auth_email_tokens').insert({
    user_id: userId,
    purpose,
    token_hash: hash(raw),
    expires_at: new Date(Date.now() + TTL_MS[purpose]).toISOString(),
  });
  if (error) {
    console.error('[emailTokens] insert failed:', error);
    return null;
  }
  return raw;
}

/**
 * Atomically spends a token: the UPDATE only matches an unused, unexpired row
 * of the right purpose, so two concurrent clicks can never both succeed.
 * Returns the owning user id, or null if the token is invalid/used/expired.
 */
export async function consumeEmailToken(rawToken: string, purpose: TokenPurpose): Promise<string | null> {
  if (!/^[a-f0-9]{64}$/.test(rawToken)) return null;
  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('auth_email_tokens')
    .update({ used_at: now })
    .eq('token_hash', hash(rawToken))
    .eq('purpose', purpose)
    .is('used_at', null)
    .gt('expires_at', now)
    .select('user_id')
    .maybeSingle();
  if (error) {
    console.error('[emailTokens] consume failed:', error);
    return null;
  }
  return data?.user_id ?? null;
}

/** Portal base URL used in emailed links (server-configured, never taken from a request). */
export const portalBase = () => (process.env.PORTAL_URL || 'https://testgenius-portal.netlify.app').replace(/\/$/, '');

// Emailed links carry the token in the URL FRAGMENT (#token=…), never the
// query string. Fragments are not sent to any server, so the token can't end
// up in access logs, CDN logs or Referer headers; the portal page reads it,
// scrubs it from the address bar, and submits it by POST.
export const verifyLink = (token: string) => `${portalBase()}/email-confirmed#token=${token}`;
export const resetLink = (token: string) => `${portalBase()}/reset-password#token=${token}`;
