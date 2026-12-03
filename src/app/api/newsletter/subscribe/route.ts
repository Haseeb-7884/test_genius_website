import { NextRequest, NextResponse } from 'next/server';

// Newsletter sign-up. Subscribers are stored ONLY at the email provider
// (Brevo) — nothing is written to our database. The API key stays on the
// server (server environment variables), never in the browser.
//
// Env vars (Coolify → the website app → Environment Variables):
//   BREVO_API_KEY            required
//   BREVO_LIST_ID            required (number of the Brevo list)
//   BREVO_DOI_TEMPLATE_ID    optional — Brevo "double opt-in" template id. When set,
//                            people must click a confirmation email (recommended).
//                            When empty, they are added directly.
export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort per-visitor limit (resets when the server instance restarts).
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 5;
}

export async function POST(req: NextRequest) {
  let body: { email?: string; website?: string; credential?: string } = {};
  try { body = await req.json(); } catch { /* handled below */ }

  // Hidden "website" field: real people leave it empty, bots fill it in.
  if (body.website) return NextResponse.json({ ok: true });

  let email = (body.email || '').trim().toLowerCase();

  // "Continue with Google": the browser sends a Google ID token; we verify it
  // with Google and take the verified email from it (never trust a typed one).
  if (body.credential) {
    const gid = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    try {
      const v = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(body.credential)}`);
      const t = await v.json().catch(() => ({}));
      if (!v.ok || !gid || t.aud !== gid || String(t.email_verified) !== 'true' || !t.email) {
        return NextResponse.json({ ok: false, error: 'Google sign-in could not be verified. Please enter your email instead.' }, { status: 400 });
      }
      email = String(t.email).toLowerCase();
    } catch {
      return NextResponse.json({ ok: false, error: 'Google sign-in failed. Please enter your email instead.' }, { status: 502 });
    }
  }
  if (!EMAIL_RE.test(email) || email.length > 120) {
    return NextResponse.json({ ok: false, error: 'Please enter a valid email address.' }, { status: 400 });
  }

  const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (limited(ip)) {
    return NextResponse.json({ ok: false, error: 'Too many attempts. Please try again in a few minutes.' }, { status: 429 });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!apiKey || !listId) {
    console.error('[newsletter] BREVO_API_KEY / BREVO_LIST_ID are not set');
    return NextResponse.json({ ok: false, error: 'Newsletter is not available right now. Please try again later.' }, { status: 503 });
  }

  const templateId = Number(process.env.BREVO_DOI_TEMPLATE_ID);
  const headers = { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' };

  try {
    // Already on our list? Tell the visitor instead of registering twice.
    const chk = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`, { headers });
    if (chk.ok) {
      const c = await chk.json().catch(() => ({}));
      if (Array.isArray(c.listIds) && c.listIds.includes(listId) && !c.emailBlacklisted) {
        return NextResponse.json({ ok: true, already: true });
      }
    }

    const res = templateId
      ? await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
          method: 'POST', headers,
          body: JSON.stringify({
            email, includeListIds: [listId], templateId,
            redirectionUrl: 'https://testgenius.pk/newsletter/confirmed',
          }),
        })
      : await fetch('https://api.brevo.com/v3/contacts', {
          method: 'POST', headers,
          body: JSON.stringify({ email, listIds: [listId], updateEnabled: true }),
        });

    // 201/204 = created/updated. 400 "already exist" is fine for the visitor too.
    if (res.ok) {
      return NextResponse.json({ ok: true, confirm: !!templateId });
    }
    const text = await res.text();
    if (res.status === 400 && /already exist|duplicate/i.test(text)) {
      return NextResponse.json({ ok: true, already: true });
    }
    console.error('[newsletter] Brevo error', res.status, text.slice(0, 300));
    return NextResponse.json({ ok: false, error: 'Could not subscribe right now. Please try again later.' }, { status: 502 });
  } catch (e) {
    console.error('[newsletter] request failed', e);
    return NextResponse.json({ ok: false, error: 'Could not subscribe right now. Please try again later.' }, { status: 502 });
  }
}
