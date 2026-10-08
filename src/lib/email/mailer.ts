import nodemailer from 'nodemailer';
import { EMAIL_LINK_TTL_MINUTES } from '../auth/emailTokens';

// ── Outgoing mail (verification + password reset) ───────────────────────────
// Plain SMTP, so it works with whichever mailbox provider is chosen (Zoho,
// Namecheap Private Email, Titan, Google Workspace…). Configure with env vars
// on the website's host:
//   SMTP_HOST   e.g. smtp.zoho.com
//   SMTP_PORT   465 (SSL) or 587 (STARTTLS)
//   SMTP_USER   full mailbox address, e.g. support@testgenius.pk
//   SMTP_PASS   mailbox password / app password
//   MAIL_FROM   optional, defaults to "TestGenius <SMTP_USER>"
export const isMailConfigured = () =>
  !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (transporter) return transporter;
  const port = Number(process.env.SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

export async function sendMail(to: string, subject: string, html: string, text: string): Promise<boolean> {
  if (!isMailConfigured()) {
    console.error('[mail] SMTP_HOST / SMTP_USER / SMTP_PASS are not set — email not sent.');
    return false;
  }
  try {
    await getTransporter().sendMail({
      from: process.env.MAIL_FROM || `TestGenius <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      text,
    });
    return true;
  } catch (err) {
    // Log only the error code — never the whole error object, which can
    // contain the recipient address, SMTP credentials' username or the link.
    const e = err as { code?: string; responseCode?: number };
    console.error('[mail] send failed:', e?.code || 'unknown', e?.responseCode || '');
    return false;
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

function layout(title: string, intro: string, buttonLabel: string, url: string, footer: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px;"><tr><td align="center">
<table width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:14px;padding:32px;">
<tr><td style="font-size:20px;font-weight:bold;color:#1e3a5f;padding-bottom:16px;">TestGenius</td></tr>
<tr><td style="font-size:18px;font-weight:bold;color:#111827;padding-bottom:10px;">${esc(title)}</td></tr>
<tr><td style="font-size:14px;line-height:1.6;color:#4b5563;padding-bottom:22px;">${intro}</td></tr>
<tr><td align="center" style="padding-bottom:22px;"><a href="${esc(url)}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:12px 28px;border-radius:999px;">${esc(buttonLabel)}</a></td></tr>
<tr><td style="font-size:12px;line-height:1.5;color:#9ca3af;">If the button doesn't work, copy this link into your browser:<br><span style="word-break:break-all;">${esc(url)}</span></td></tr>
<tr><td style="font-size:12px;line-height:1.5;color:#9ca3af;padding-top:16px;">${footer}</td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendVerificationEmail(to: string, name: string, url: string): Promise<boolean> {
  const first = esc(name.split(' ')[0] || 'there');
  return sendMail(
    to,
    'Confirm your TestGenius account',
    layout('Confirm your email', `Hi ${first}, thanks for signing up. Confirm your email address to activate your account. This link is valid for ${EMAIL_LINK_TTL_MINUTES} minutes and can be used once.`, 'Confirm email', url, "If you didn't create a TestGenius account, you can ignore this email. If the link expires, request a new one from the sign-in page."),
    `Hi ${name}, confirm your TestGenius account (valid ${EMAIL_LINK_TTL_MINUTES} minutes, single use): ${url}\nIf you didn't sign up, ignore this email.`
  );
}

export async function sendPasswordResetEmail(to: string, name: string, url: string): Promise<boolean> {
  const first = esc(name.split(' ')[0] || 'there');
  return sendMail(
    to,
    'Reset your TestGenius password',
    layout('Reset your password', `Hi ${first}, we received a request to reset your password. Click below to choose a new one. This link is valid for ${EMAIL_LINK_TTL_MINUTES} minutes and can be used once.`, 'Reset password', url, "If you didn't request this, you can safely ignore this email — your password won't change. Never share this link with anyone."),
    `Hi ${name}, reset your TestGenius password (valid ${EMAIL_LINK_TTL_MINUTES} minutes, single use): ${url}\nIf you didn't request this, ignore this email. Never share this link.`
  );
}
