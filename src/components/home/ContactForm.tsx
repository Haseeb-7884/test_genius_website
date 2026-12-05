'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle, ArrowRight } from 'lucide-react';
import Reveal from './Reveal';

// Single source of truth for the site's real contact number — same number
// used in Footer.tsx. Kept here too (not imported from there) since this is
// a tiny, framework-free constant; if this ever needs to change in more
// than these two places, it's worth promoting to a shared lib/constants.ts.
interface ContactProps { email: string; phone: string; whatsappNumber: string }

// Real WhatsApp glyph (not lucide's generic MessageCircle) so this reads as
// unmistakably WhatsApp at a glance, not just "some chat icon" — official
// brand mark, single-color so it can sit on the brand-green background below.
export function WhatsAppLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.004 3C9.374 3 3.998 8.373 3.998 15c0 2.357.675 4.556 1.838 6.42L3 29l7.76-2.787A12.93 12.93 0 0 0 16.004 27C22.634 27 28 21.627 28 15S22.634 3 16.004 3Zm0 23.4a10.36 10.36 0 0 1-5.288-1.447l-.379-.225-4.605 1.654 1.527-4.578-.246-.392A10.36 10.36 0 0 1 5.6 15c0-5.744 4.66-10.4 10.404-10.4C21.742 4.6 26.4 9.256 26.4 15S21.742 26.4 16.004 26.4Zm5.723-7.797c-.313-.157-1.853-.914-2.14-1.018-.287-.105-.497-.157-.706.157-.21.313-.812 1.018-.996 1.227-.183.21-.366.236-.679.079-.313-.157-1.322-.487-2.518-1.553-.931-.83-1.56-1.856-1.744-2.17-.183-.314-.02-.483.138-.64.141-.14.313-.366.47-.549.157-.183.209-.314.313-.523.105-.21.052-.392-.026-.549-.079-.157-.706-1.701-.967-2.33-.254-.612-.512-.529-.706-.539l-.601-.01c-.209 0-.549.078-.837.392-.287.313-1.096 1.07-1.096 2.61s1.122 3.028 1.278 3.237c.157.21 2.21 3.374 5.354 4.732.748.323 1.33.516 1.785.66.75.239 1.433.205 1.973.124.602-.09 1.853-.757 2.114-1.488.261-.732.261-1.358.183-1.488-.078-.131-.287-.21-.6-.366Z" />
    </svg>
  );
}

export default function ContactSection({ email, phone, whatsappNumber }: ContactProps) {
  const WHATSAPP_HREF = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hi TestGenius, I have a question about')}`;
  const contactPoints = [
    { icon: Mail, title: 'Email Us', detail: email, sub: 'We reply within 24 hours', href: `mailto:${email}` },
    { icon: Phone, title: 'Call Us', detail: phone, sub: 'Mon–Fri, 9am–6pm', href: `tel:${phone.replace(/[^\d+]/g, '')}` },
    { icon: MapPin, title: 'Location', detail: 'Available in Pakistan', sub: '100% online platform', href: null as string | null },
  ];
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [hp, setHp] = useState(''); // honeypot: bots fill it, people never see it

  // Messages go to the site's inbox through EmailJS (set the three NEXT_PUBLIC_EMAILJS_* values in Coolify).
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    // Bots fill the hidden field. They get a fake "sent" screen and nothing is sent; a real person never sees it.
    if (hp) { setContactSent(true); return; }
    const service = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const template = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const key = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
    if (!service || !template || !key) {
      setSendError(`Sending is not available right now. Please email us at ${email}.`);
      return;
    }
    setSending(true); setSendError('');
    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          service_id: service,
          template_id: template,
          user_id: key,
          template_params: {
            from_name: contactForm.name.trim(),
            from_email: contactForm.email.trim(),
            // Aliases so the stock "Contact Us" template variables also work.
            name: contactForm.name.trim(),
            email: contactForm.email.trim(),
            time: new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' }),
            reply_to: contactForm.email.trim(),
            message: contactForm.message.trim(),
            // Where the message came from (shown in the email so you can see which page/device it was sent from).
            page_url: typeof window !== 'undefined' ? window.location.href : '',
            device: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 160) : '',
          },
        }),
      });
      if (!res.ok) {
        // EmailJS says exactly what is wrong (bad key, template, disconnected Gmail...) — keep it for debugging.
        const reason = await res.text();
        console.error('[contact form] EmailJS', res.status, reason);
        setSendError(`Your message could not be sent (error ${res.status}). Please try again, or email us at ${email}.`);
        return;
      }
      setContactSent(true);
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setContactSent(false), 6000);
    } catch {
      setSendError(`Your message could not be sent. Please try again, or email us at ${email}.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden py-16 px-4 bg-white dark:bg-[#1e293b]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">Get In Touch</span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">Contact Us</h2>
          <p className="text-gray-600 dark:text-gray-400">Have questions? We&apos;d love to hear from you</p>
        </Reveal>
        <div className="grid md:grid-cols-2 gap-12">
          <div className="space-y-4">
            {contactPoints.map((item) => {
              const content = (
                <>
                  <div className="w-12 h-12 bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] rounded-xl flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#1e3a5f] dark:text-white mb-1">{item.title}</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{item.detail}</p>
                    <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">{item.sub}</p>
                  </div>
                </>
              );
              const className = "flex items-start gap-4 p-5 bg-gray-50 dark:bg-[#0f172a] rounded-xl border border-gray-100 dark:border-gray-700 transition" + (item.href ? " hover:border-[#7c3aed]/50 hover:shadow-md" : "");
              return item.href ? (
                <a key={item.title} href={item.href} target={item.href.startsWith('http') ? '_blank' : undefined} rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined} className={className}>
                  {content}
                </a>
              ) : (
                <div key={item.title} className={className}>{content}</div>
              );
            })}
          </div>
          <div className="bg-gray-50 dark:bg-[#0f172a] rounded-xl border border-gray-100 dark:border-gray-700 p-6">
            {contactSent ? (
              <div className="flex flex-col items-center justify-center h-full py-8">
                <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
                <h3 className="text-xl font-bold text-[#1e3a5f] dark:text-white mb-2">Message Sent!</h3>
                <p className="text-gray-500 dark:text-gray-400 text-center text-sm">Thank you for reaching out. We&apos;ll get back to you soon.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your Name</label>
                  <input type="text" required value={contactForm.name} onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7c3aed] bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    placeholder="Enter your name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                  <input type="email" required value={contactForm.email} onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7c3aed] bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    placeholder="Enter your email" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
                  <textarea required rows={4} value={contactForm.message} onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7c3aed] bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                    placeholder="How can we help you?" />
                </div>
                {/* Honeypot — hidden from people */}
                <input type="text" name="tg_hp_field" tabIndex={-1} autoComplete="new-password" data-lpignore="true" data-1p-ignore="true" value={hp} onChange={(e) => setHp(e.target.value)}
                  style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }} aria-hidden="true" />
                {sendError && <p className="text-sm text-red-500">{sendError}</p>}
                <button type="submit" disabled={sending} className="w-full py-3 bg-[#7c3aed] text-white rounded-lg hover:bg-[#6d28d9] transition font-medium flex items-center justify-center gap-2 disabled:opacity-60">
                  {sending ? 'Sending…' : <>Send Message <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Standalone WhatsApp callout — deliberately separate from the
            contact-points list and the form above, in WhatsApp's own brand
            green, so it reads as its own clear "chat with us instantly"
            option rather than getting lost as one more line item among
            email/phone/location. */}
        <Reveal className="mt-10">
          <a
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col sm:flex-row items-center justify-between gap-5 bg-gradient-to-r from-[#25D366] to-[#1DA851] rounded-2xl p-6 sm:p-7 shadow-lg shadow-emerald-900/10 hover:shadow-xl hover:shadow-emerald-900/20 transition-all hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center flex-shrink-0">
                <WhatsAppLogo className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Chat with us on WhatsApp</h3>
                <p className="text-emerald-50/90 text-sm">{phone} — usually replies within minutes</p>
              </div>
            </div>
            <span className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-white text-[#1DA851] rounded-full font-semibold text-sm group-hover:scale-[1.03] transition-transform">
              <WhatsAppLogo className="w-4.5 h-4.5" /> Message Us
            </span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}