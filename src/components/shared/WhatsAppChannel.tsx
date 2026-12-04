'use client';

import { useEffect, useState } from 'react';
import { WhatsAppLogo } from '../home/ContactForm';
import { WHATSAPP_CHANNEL_URL } from '../../lib/siteConfig';

// "Follow our WhatsApp channel" button that sits just above the Geni button.
// It grabs attention without being annoying:
//  - a soft green ring pulses all the time (visible without hovering),
//  - the label slides out ("Follow our WhatsApp channel") a moment after the page opens,
//    stays ~7 s, folds back to just the icon, and re-appears briefly every 45 s.
// On phones the label is shorter and smaller so it never crowds the screen.
const CHANNEL_URL = WHATSAPP_CHANNEL_URL;

export default function WhatsAppChannel() {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const cycle = () => {
      setExpanded(true);
      timers.push(setTimeout(() => setExpanded(false), 7000));
    };
    timers.push(setTimeout(cycle, 1500));
    const every = setInterval(cycle, 45000);
    return () => { timers.forEach(clearTimeout); clearInterval(every); };
  }, []);

  return (
    <a
      href={CHANNEL_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Follow the TestGenius WhatsApp channel"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className="wa-wrap group relative flex items-center rounded-full bg-[#25d366] text-white shadow-lg shadow-green-900/30 pl-3.5 pr-0 h-12"
    >
      <span
        className={`overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-500 ease-out ${expanded ? 'max-w-[13rem] opacity-100 mr-2.5' : 'max-w-0 opacity-0 mr-0'}`}
      >
        <span className="sm:hidden">Follow on WhatsApp</span>
        <span className="hidden sm:inline">Follow our WhatsApp channel</span>
      </span>
      <span className="relative flex items-center justify-center w-12 h-12 -mr-0.5">
        <span className="absolute inset-1 rounded-full bg-white/60 animate-ping" aria-hidden="true" />
        <WhatsAppLogo className="relative w-7 h-7" />
      </span>
    </a>
  );
}
