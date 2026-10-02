'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin, MessageCircle, CheckCircle, ArrowRight } from 'lucide-react';
import Reveal from './Reveal';

// Single source of truth for the site's real contact number — same number
// used in Footer.tsx. Kept here too (not imported from there) since this is
// a tiny, framework-free constant; if this ever needs to change in more
// than these two places, it's worth promoting to a shared lib/constants.ts.
const CONTACT_PHONE_DISPLAY = '+92 300 4439221';
const CONTACT_PHONE_TEL = '+923004439221'; // tel: link — no spaces
const CONTACT_WHATSAPP_NUMBER = '923004439221'; // wa.me — no leading +, no spaces

const contactPoints = [
  { icon: Mail, title: 'Email Us', detail: 'support@testgenius.com', sub: 'We reply within 24 hours', href: 'mailto:support@testgenius.com' },
  { icon: Phone, title: 'Call Us', detail: CONTACT_PHONE_DISPLAY, sub: 'Mon–Fri, 9am–6pm', href: `tel:${CONTACT_PHONE_TEL}` },
  {
    icon: MessageCircle, title: 'WhatsApp Us', detail: CONTACT_PHONE_DISPLAY, sub: 'Fastest way to reach us',
    href: `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi TestGenius, I have a question about')}`,
  },
  { icon: MapPin, title: 'Location', detail: 'Available in Pakistan', sub: '100% online platform', href: null },
];

export default function ContactSection() {
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSent, setContactSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: wire this to a real submission endpoint (e.g. a Supabase table
    // or an email service) — currently just a visual confirmation, matching
    // the original React version's behavior.
    setContactSent(true);
    setContactForm({ name: '', email: '', message: '' });
    setTimeout(() => setContactSent(false), 4000);
  };

  return (
    <section id="contact" className="py-16 px-4 bg-white dark:bg-[#1e293b]">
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
                <button type="submit" className="w-full py-3 bg-[#7c3aed] text-white rounded-lg hover:bg-[#6d28d9] transition font-medium flex items-center justify-center gap-2">
                  Send Message <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}