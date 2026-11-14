// Daily database health check (free Supabase plan = 500 MB).
// Emails support@ through Brevo when the database is unreachable or getting full.
// Needs (already in Netlify): NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// BREVO_API_KEY, BREVO_SENDER_EMAIL. Optional: DB_ALERT_EMAIL (default support@testgenius.pk).
import { createClient } from '@supabase/supabase-js';

export const config = { schedule: '0 4 * * *' };

async function alertEmail(subject: string, html: string) {
  const key = process.env.BREVO_API_KEY;
  const sender = process.env.BREVO_SENDER_EMAIL;
  if (!key || !sender) { console.error('[db-health] cannot send alert: BREVO_API_KEY / BREVO_SENDER_EMAIL missing'); return; }
  const to = process.env.DB_ALERT_EMAIL || 'support@testgenius.pk';
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: { email: sender, name: 'TestGenius Monitor' }, to: [{ email: to }], subject, htmlContent: html }),
  });
  if (!res.ok) console.error('[db-health] alert email failed', res.status);
}

export default async () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) { console.error('[db-health] missing Supabase env vars'); return new Response('missing env'); }

  try {
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await supabase.rpc('get_db_usage');
    if (error || !data || !data[0]) throw new Error(error?.message || 'no data');
    const used = Number(data[0].db_bytes);
    const limit = Number(data[0].db_limit_bytes);
    const pct = Math.round((used / limit) * 100);
    console.log(`[db-health] database ${Math.round(used / 1048576)} MB of ${Math.round(limit / 1048576)} MB (${pct}%)`);
    if (pct >= 70) {
      await alertEmail(
        `TestGenius database is ${pct}% full`,
        `<p>The Supabase database is using <b>${Math.round(used / 1048576)} MB of ${Math.round(limit / 1048576)} MB</b> (${pct}%).</p>` +
        `<p>At 100% the free plan becomes read-only. Delete old tracking rows, remove unused data, or upgrade before it fills.</p>`
      );
    }
    return new Response(`ok ${pct}%`);
  } catch (e) {
    console.error('[db-health] database check failed', e);
    await alertEmail('TestGenius database check FAILED', `<p>The daily check could not reach the Supabase database (it may be paused, restricted or down).</p><p>Error: ${String((e as Error).message || e)}</p>`);
    return new Response('failed', { status: 500 });
  }
};
