'use client';

import { openConsentSettings } from '../../lib/consent';

import Link from 'next/link';
import { GraduationCap, Mail, Phone, MapPin, MessageCircle, Tag, FileText, Briefcase } from 'lucide-react';
import PortalLink from './PortalLink';
import SiteSearch from '../search/SiteSearch';

import type { FooterLink } from '../../lib/data';

interface FooterProps {
  latest?: { blogs: FooterLink[]; jobs: FooterLink[] };
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  social: { facebook: string; instagram: string; linkedin: string; youtube: string };
}

const Footer: React.FC<FooterProps> = ({ contactEmail, contactPhone, whatsappNumber, social, latest }) => {
  return (
    <footer className="bg-gradient-to-b from-[#1e3a5f] to-[#162d4a] dark:from-[#0a0f1e] dark:to-[#060b17] text-white pt-14 pb-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-9 mb-10">

          <div className="col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-purple-400 to-[#7c3aed] rounded-xl flex items-center justify-center shadow-lg shadow-purple-900/30">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">TestGenius</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
              A free exam-preparation website for Pakistan. Practice MCQs, read preparation guides, and find the latest job openings — all in one place.
            </p>
            <div className="flex items-center gap-3 mt-4">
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
            <SiteSearch variant="nav" up className="mt-5 max-w-xs" />
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Explore</h3>
            <ul className="space-y-2.5">
              <li><Link prefetch={false} href="/categories" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><Tag className="w-3.5 h-3.5" /> Categories</Link></li>
              <li><Link prefetch={false} href="/blog" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><FileText className="w-3.5 h-3.5" /> Blog</Link></li>
              <li><Link prefetch={false} href="/jobs" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><Briefcase className="w-3.5 h-3.5" /> Jobs</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2.5">
              <li><Link prefetch={false} href="/" className="text-gray-400 hover:text-white text-sm transition">Home</Link></li>
              <li><Link prefetch={false} href="/about" className="text-gray-400 hover:text-white text-sm transition">About</Link></li>
              <li><Link prefetch={false} href="/contact" className="text-gray-400 hover:text-white text-sm transition">Contact</Link></li>
              <li><Link prefetch={false} href="/privacy" className="text-gray-400 hover:text-white text-sm transition">Privacy Policy</Link></li>
              <li><Link prefetch={false} href="/terms" className="text-gray-400 hover:text-white text-sm transition">Terms &amp; Conditions</Link></li>
              {/* /login and /register live in the separate React app */}
              <li><PortalLink href="/login" className="text-gray-400 hover:text-white text-sm transition">Login</PortalLink></li>
              <li><PortalLink href="/register" className="text-gray-400 hover:text-white text-sm transition">Register Free</PortalLink></li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1 min-w-0">
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact</h3>
            <ul className="space-y-3">
              <li><a href={`mailto:${contactEmail}`} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><Mail className="w-4 h-4 text-purple-300 flex-shrink-0" /> {contactEmail}</a></li>
              <li><a href={`tel:${contactPhone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><Phone className="w-4 h-4 text-purple-300 flex-shrink-0" /> {contactPhone}</a></li>
              <li><a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><MessageCircle className="w-4 h-4 text-purple-300 flex-shrink-0" /> WhatsApp Us</a></li>
              <li className="flex items-center gap-2 text-gray-400 text-sm"><MapPin className="w-4 h-4 text-purple-300 flex-shrink-0" /> Available in Pakistan</li>
            </ul>
          </div>
        </div>

        {latest && (latest.blogs.length > 0 || latest.jobs.length > 0) && (
          <div className="grid md:grid-cols-2 gap-x-10 gap-y-6 border-t border-white/10 pt-8 mb-8">
            {([['Latest Articles', latest.blogs], ['Latest Jobs', latest.jobs]] as const).map(([heading, links]) => links.length > 0 && (
              <div key={heading}>
                <h3 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">{heading}</h3>
                <ul className="space-y-2">
                  {links.map((l) => (
                    <li key={l.href}><Link prefetch={false} href={l.href} className="text-gray-400 hover:text-white text-sm transition line-clamp-1">{l.title}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <div className="flex flex-col lg:flex-row items-center gap-2 lg:gap-4">
            <p className="text-gray-400 text-sm">© {new Date().getFullYear()} TestGenius. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-gray-500">
              <Link prefetch={false} href="/terms" className="hover:text-purple-300 transition">Terms &amp; Conditions</Link>
              <span className="text-gray-700">·</span>
              <Link prefetch={false} href="/privacy" className="hover:text-purple-300 transition">Privacy Policy</Link>
              <span className="text-gray-700">·</span>
              <Link prefetch={false} href="/disclaimer" className="hover:text-purple-300 transition">Disclaimer</Link>
              <span className="text-gray-700">·</span>
              <Link prefetch={false} href="/about" className="hover:text-purple-300 transition">About</Link>
              <span className="text-gray-700">·</span>
              <Link prefetch={false} href="/contact" className="hover:text-purple-300 transition">Contact</Link>
              <span className="text-gray-700">·</span>
              <Link prefetch={false} href="/editorial-policy" className="hover:text-purple-300 transition">Editorial Policy</Link>
              <span className="text-gray-700">·</span>
              <button type="button" onClick={openConsentSettings} className="hover:text-purple-300 transition">Cookie Settings</button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-gray-500">
            <span>Built for learners in Pakistan 🇵🇰</span>
            <span className="text-gray-700">·</span>
            <span>testgenius.pk version 1.0.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;