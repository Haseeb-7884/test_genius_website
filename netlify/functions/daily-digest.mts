// Daily newsletter: every evening, if jobs or articles were published today
// (Pakistan time), create ONE email campaign in Brevo and send it to the
// "TestGenius Newsletter" list. Subscribers live only at Brevo; this function
// only reads today's published posts (two small reads) and calls Brevo.
//
// Turned OFF until you set NEWSLETTER_AUTO_SEND=true in Netlify.
// Netlify env vars needed: BREVO_API_KEY, BREVO_LIST_ID, BREVO_SENDER_EMAIL
// (a sender verified in Brevo, e.g. updates@testgenius.pk; optional BREVO_REPLY_TO, default support@testgenius.pk), NEXT_PUBLIC_SUPABASE_URL,
// NEXT_PUBLIC_SUPABASE_ANON_KEY (already set for the site).
import { createClient } from '@supabase/supabase-js';

const SITE = 'https://testgenius.pk';
const PKT_MS = 5 * 60 * 60 * 1000;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default async () => {
  if (process.env.NEWSLETTER_AUTO_SEND !== 'true') return new Response('auto-send is off');

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!apiKey || !listId || !senderEmail || !url || !anon) { console.error('[daily-digest] missing env vars'); return new Response('missing env', { status: 500 }); }

  // Today in Pakistan time: [00:00, 24:00)
  const day = new Date(Date.now() + PKT_MS).toISOString().slice(0, 10);
  const start = new Date(`${day}T00:00:00+05:00`);
  const end = new Date(start.getTime() + 86400000);

  const supabase = createClient(url, anon, { auth: { persistSession: false } });
  const [jobsRes, blogsRes] = await Promise.all([
    supabase.from('jobs').select('title, slug, company').eq('is_published', true)
      .gte('published_at', start.toISOString()).lt('published_at', end.toISOString()).order('published_at', { ascending: false }).limit(40),
    supabase.from('blogs').select('title, slug').eq('is_published', true)
      .gte('published_at', start.toISOString()).lt('published_at', end.toISOString()).order('published_at', { ascending: false }).limit(40),
  ]);
  const jobs = (jobsRes.data || []) as { title: string; slug: string; company: string | null }[];
  const blogs = (blogsRes.data || []) as { title: string; slug: string }[];
  if (jobs.length === 0 && blogs.length === 0) return new Response('nothing published today');

  const label = new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const section = (title: string, items: string, more: string) =>
    items ? `<h2 style="font-size:18px;color:#1e3a5f;margin:24px 0 8px">${title}</h2><ul style="padding-left:18px;margin:0">${items}</ul>${more}` : '';
  const jobsHtml = section('New jobs', jobs.map((j) =>
    `<li style="margin:6px 0"><a href="${SITE}/jobs/${esc(j.slug)}" style="color:#7c3aed;text-decoration:none;font-weight:600">${esc(j.title)}</a>${j.company ? ` <span style="color:#6b7280">- ${esc(j.company)}</span>` : ''}</li>`).join(''),
    `<p style="margin:10px 0"><a href="${SITE}/jobs/daily/${day}" style="color:#7c3aed">See all jobs of the day</a></p>`);
  const blogsHtml = section('New articles', blogs.map((b) =>
    `<li style="margin:6px 0"><a href="${SITE}/blog/${esc(b.slug)}" style="color:#7c3aed;text-decoration:none;font-weight:600">${esc(b.title)}</a></li>`).join(''),
    `<p style="margin:10px 0"><a href="${SITE}/blog/daily/${day}" style="color:#7c3aed">See all articles of the day</a></p>`);

  const html = `<!doctype html><html><body style="margin:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:600px;margin:0 auto;background:#ffffff">
  <div style="background:linear-gradient(90deg,#1e3a5f,#7c3aed);padding:22px;text-align:center;color:#ffffff">
    <div style="font-size:22px;font-weight:700">TestGenius</div>
    <div style="font-size:14px;opacity:.9;margin-top:4px">Today's jobs &amp; articles - ${label}</div>
  </div>
  <div style="padding:8px 24px 24px;color:#374151;font-size:15px;line-height:1.5">
    ${jobsHtml}${blogsHtml}
    <p style="margin-top:28px"><a href="${SITE}/categories" style="display:inline-block;background:#7c3aed;color:#ffffff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Practice free MCQs</a></p>
  </div>
  <div style="padding:16px 24px;background:#f9fafb;color:#6b7280;font-size:12px;text-align:center">
    You receive this because you subscribed on testgenius.pk.<br>
    <a href="{{ unsubscribe }}" style="color:#6b7280">Unsubscribe</a>
  </div>
</div></body></html>`;

  const headers = { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' };
  const created = await fetch('https://api.brevo.com/v3/emailCampaigns', {
    method: 'POST', headers,
    body: JSON.stringify({
      name: `Daily digest ${day}`,
      subject: `${jobs.length ? `${jobs.length} new job${jobs.length === 1 ? '' : 's'}` : ''}${jobs.length && blogs.length ? ' & ' : ''}${blogs.length ? `${blogs.length} new article${blogs.length === 1 ? '' : 's'}` : ''} on TestGenius`,
      sender: { name: 'TestGenius Updates', email: senderEmail },
      // Replies to the newsletter go to the support inbox.
      replyTo: process.env.BREVO_REPLY_TO || 'support@testgenius.pk',
      htmlContent: html,
      recipients: { listIds: [listId] },
    }),
  });
  const createdText = await created.text();
  if (!created.ok) { console.error('[daily-digest] create failed', created.status, createdText.slice(0, 400)); return new Response('create failed', { status: 502 }); }
  const id = (JSON.parse(createdText) as { id: number }).id;

  const sent = await fetch(`https://api.brevo.com/v3/emailCampaigns/${id}/sendNow`, { method: 'POST', headers });
  if (!sent.ok) { console.error('[daily-digest] send failed', sent.status, (await sent.text()).slice(0, 400)); return new Response('send failed', { status: 502 }); }
  console.log(`[daily-digest] sent campaign ${id}: ${jobs.length} jobs, ${blogs.length} articles`);
  return new Response('sent');
};

// 13:00 UTC = 18:00 Pakistan time, every day.
export const config = { schedule: '0 13 * * *' };
