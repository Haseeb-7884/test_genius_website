'use client';

import { openConsentSettings } from '../../lib/consent';

import Link from 'next/link';
import { GraduationCap, Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import PortalLink from './PortalLink';
import NewsletterForm from '../shared/NewsletterForm';

interface FooterProps {
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  social: { facebook: string; instagram: string; linkedin: string; youtube: string };
}

// Every list row uses the same text size, line height and gap, so the columns line up evenly.
const link = 'text-slate-300 hover:text-white text-[13px] sm:text-sm leading-6 transition';
const heading = 'font-semibold text-white text-xs uppercase tracking-[0.14em] mb-3 pb-2 border-b border-white/10';

const Footer: React.FC<FooterProps> = ({ contactEmail, contactPhone, whatsappNumber, social }) => {
  return (
    <footer className="bg-gradient-to-b from-[#1e3a5f] to-[#162d4a] dark:from-[#0a0f1e] dark:to-[#060b17] text-white pt-9 sm:pt-11 pb-5 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-8 mb-7">

          {/* Brand */}
          <div className="col-span-2 lg:col-span-1 min-w-0">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 bg-gradient-to-br from-purple-400 to-[#7c3aed] rounded-xl flex items-center justify-center shadow-lg shadow-purple-900/30">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">TestGenius</span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed max-w-sm">
              A free exam-preparation website for Pakistan. Practice MCQs, read preparation guides, and find the latest job openings, all in one place.
            </p>
            <div className="flex items-center gap-2.5 mt-4">
              {social.facebook && <a href={social.facebook} target="_blank" rel="noopener noreferrer" aria-label="TestGenius on Facebook"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#7c3aed] flex items-center justify-center transition">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.5-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21h3z" /></svg>
              </a>}
              {social.instagram && <a href={social.instagram} target="_blank" rel="noopener noreferrer" aria-label="TestGenius on Instagram"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#7c3aed] flex items-center justify-center transition">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-white" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" className="fill-white" /></svg>
              </a>}
              {social.linkedin && <a href={social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="TestGenius on LinkedIn"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#7c3aed] flex items-center justify-center transition">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true"><path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.4c0-3.1-1.65-4.9-4.3-4.9-1.4 0-2.35.77-2.74 1.5V8.5H10V20h3.4v-6.1c0-1.6.3-3.15 2.28-3.15 1.95 0 1.98 1.83 1.98 3.25V20h3.4l-.62-6.6Z" /></svg>
              </a>}
              {social.youtube && <a href={social.youtube} target="_blank" rel="noopener noreferrer" aria-label="TestGenius on YouTube"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#7c3aed] flex items-center justify-center transition">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.3 5 12 5 12 5s-6.3 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.76 2 12 2 12s0 3.24.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.7 19 12 19 12 19s6.3 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.4-4.8ZM10 15V9l5.2 3L10 15Z" /></svg>
              </a>}
            </div>
          </div>

          {/* Quick Links */}
          <div className="min-w-0">
            <h3 className={heading}>Quick Links</h3>
            <ul className="space-y-2.5">
              {/* /register lives in the separate React app */}
              <li><PortalLink href="/register" className={link}>Register Free</PortalLink></li>
              <li><Link prefetch={false} href="/editorial-policy" className={link}>Editorial Policy</Link></li>
              <li><Link prefetch={false} href="/privacy" className={link}>Privacy Policy</Link></li>
              <li><Link prefetch={false} href="/terms" className={link}>Terms &amp; Conditions</Link></li>
              <li><Link prefetch={false} href="/disclaimer" className={link}>Disclaimer</Link></li>
              <li><button type="button" onClick={openConsentSettings} className={`${link} text-left`}>Cookie Settings</button></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="min-w-0">
            <h3 className={heading}>Contact</h3>
            <ul className="space-y-2.5">
              <li><a href={`mailto:${contactEmail}`} className={`flex items-center gap-2 sm:gap-2.5 whitespace-nowrap ${link}`}><Mail className="w-4 h-4 text-purple-300 flex-shrink-0" /> {contactEmail}</a></li>
              <li><a href={`tel:${contactPhone.replace(/[^\d+]/g, '')}`} className={`flex items-center gap-2.5 ${link}`}><Phone className="w-4 h-4 text-purple-300 flex-shrink-0" /> {contactPhone}</a></li>
              <li><a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2.5 ${link}`}><MessageCircle className="w-4 h-4 text-purple-300 flex-shrink-0" /> WhatsApp Us</a></li>
              <li className="flex items-center gap-2.5 text-slate-300 text-[13px] sm:text-sm leading-6"><MapPin className="w-4 h-4 text-purple-300 flex-shrink-0" /> Available in Pakistan</li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="col-span-2 lg:col-span-1 min-w-0 border-t border-white/10 pt-6 lg:border-0 lg:pt-0">
            <h3 className={heading}>Newsletter</h3>
            <NewsletterForm variant="footer" />
          </div>
        </div>

        <div className="border-t border-white/10 pt-4 flex flex-col md:flex-row justify-between items-center gap-1 text-center md:text-left">
          <p className="text-slate-300 text-sm">© {new Date().getFullYear()} TestGenius. All rights reserved. <span className="text-slate-400 text-xs">· Version 1.0</span></p>
          {/* Government non-affiliation notice, in the slot of the old version line (no extra height). Full text on the Disclaimer page. */}
          <p className="text-xs text-slate-400">
            Independent platform, not affiliated with FPSC, PPSC, NTS or any government body.{' '}
            <Link prefetch={false} href="/disclaimer#non-affiliation" className="underline underline-offset-2 hover:text-white transition">Disclaimer</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
