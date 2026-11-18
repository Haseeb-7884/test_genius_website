'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, FileText, Shield, AlertTriangle } from 'lucide-react';

const legalLinks = [
  { name: 'Terms & Conditions', href: '/terms', icon: FileText },
  { name: 'Privacy Policy', href: '/privacy', icon: Shield },
  { name: 'Disclaimer', href: '/disclaimer', icon: AlertTriangle },
];

// Self-contained — drop this anywhere in the navbar's link row. Matches
// the plain-text nav-link style already used for Categories/Blog/Jobs;
// adjust the trigger button's className to match exactly if needed.
export default function LegalDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 text-sm font-medium text-gray-200 hover:text-white transition"
      >
        Legal <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 w-52 bg-white dark:bg-[#111d35] rounded-xl shadow-xl border border-gray-100 dark:border-white/10 py-1.5 overflow-hidden z-50">
          {legalLinks.map((item) => (
            <Link prefetch={false}
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5 transition"
            >
              <item.icon className="w-4 h-4 text-[#7c3aed] flex-shrink-0" />
              {item.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}