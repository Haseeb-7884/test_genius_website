'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';
import { GraduationCap, Mail, Phone, MapPin, MessageCircle, Tag, FileText, Briefcase, FileCheck2, Keyboard } from 'lucide-react';
import PortalLink from './PortalLink';
import NewsletterForm from '../shared/NewsletterForm';
import { SOCIAL_LINKS } from '../../lib/siteConfig';

const Footer: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  // Same reasoning as Navbar's scrollTo — go through the Lenis instance
  // (root:true on SmoothScroll makes it globally reachable via this hook)
  // instead of native scrollIntoView, so the two smooth-scroll systems
  // don't fight each other and produce janky/double-animated scrolling.
  // Falls back to native scrollIntoView if Lenis isn't mounted (e.g.
  // prefers-reduced-motion is on, so SmoothScroll renders nothing).
  const lenis = useLenis();

  const scrollTo = (id: string) => {
    const jump = () => {
      if (lenis) lenis.scrollTo(`#${id}`, { offset: -80 });
      else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };
    if (pathname !== '/') {
      router.push('/');
      setTimeout(jump, 300);
      return;
    }
    jump();
  };

  return (
    <footer className="bg-gradient-to-b from-[#1e3a5f] to-[#162d4a] dark:from-[#0a0f1e] dark:to-[#060b17] text-white pt-14 pb-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-8 mb-10">

          <div className="md:col-span-2">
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
              <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" aria-label="TestGenius on Facebook"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#7c3aed] flex items-center justify-center transition">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.5-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21h3z" /></svg>
              </a>
              <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="TestGenius on Instagram"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#7c3aed] flex items-center justify-center transition">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-white" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" className="fill-white" /></svg>
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Explore</h3>
            <ul className="space-y-2.5">
              <li><Link href="/categories" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><Tag className="w-3.5 h-3.5" /> Categories</Link></li>
              <li><Link href="/blog" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><FileText className="w-3.5 h-3.5" /> Blog</Link></li>
              <li><Link href="/jobs" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><Briefcase className="w-3.5 h-3.5" /> Jobs</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2.5">
              <li><Link href="/" className="text-gray-400 hover:text-white text-sm transition">Home</Link></li>
              <li><button onClick={() => scrollTo('about')} className="text-gray-400 hover:text-white text-sm transition">About</button></li>
              <li><button onClick={() => scrollTo('contact')} className="text-gray-400 hover:text-white text-sm transition">Contact</button></li>
              {/* /login and /register live in the separate React app */}
              <li><PortalLink href="/login" className="text-gray-400 hover:text-white text-sm transition">Login</PortalLink></li>
              <li><PortalLink href="/register" className="text-gray-400 hover:text-white text-sm transition">Register Free</PortalLink></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact</h3>
            <ul className="space-y-3">
              <li><a href="mailto:support@testgenius.pk" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><Mail className="w-4 h-4 text-purple-300 flex-shrink-0" /> support@testgenius.pk</a></li>
              <li><a href="tel:+923004439221" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><Phone className="w-4 h-4 text-purple-300 flex-shrink-0" /> +92 300 4439221</a></li>
              <li><a href="https://wa.me/923004439221" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"><MessageCircle className="w-4 h-4 text-purple-300 flex-shrink-0" /> WhatsApp Us</a></li>
              <li className="flex items-center gap-2 text-gray-400 text-sm"><MapPin className="w-4 h-4 text-purple-300 flex-shrink-0" /> Available in Pakistan</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Our Products</h3>
            <ul className="space-y-2.5">
              <li>
                <a href="https://resumeginiues.netlify.app/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition">
                  <FileCheck2 className="w-3.5 h-3.5" /> ResumeGenius
                </a>
              </li>
              <li>
                <a href="https://typegenius.app/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition">
                  <Keyboard className="w-3.5 h-3.5" /> TypeGenius
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-xl mb-10"><NewsletterForm variant="dark" /></div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <p className="text-gray-400 text-sm">© {new Date().getFullYear()} TestGenius. All rights reserved.</p>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <Link href="/terms" className="hover:text-purple-300 transition">Terms &amp; Conditions</Link>
              <span className="text-gray-700">·</span>
              <Link href="/privacy" className="hover:text-purple-300 transition">Privacy Policy</Link>
              <span className="text-gray-700">·</span>
              <Link href="/disclaimer" className="hover:text-purple-300 transition">Disclaimer</Link>
              <span className="text-gray-700">·</span>
              <Link href="/about" className="hover:text-purple-300 transition">About</Link>
              <span className="text-gray-700">·</span>
              <Link href="/contact" className="hover:text-purple-300 transition">Contact</Link>
              <span className="text-gray-700">·</span>
              <Link href="/editorial-policy" className="hover:text-purple-300 transition">Editorial Policy</Link>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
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