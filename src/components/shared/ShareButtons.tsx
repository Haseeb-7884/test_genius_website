'use client';

import { useState } from 'react';
import { Link2, Check } from 'lucide-react';

interface Props {
  url: string;
  title: string;
}

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
    <path d="M12.04 2a9.9 9.9 0 0 0-8.4 15.1L2 22l5.05-1.6A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3 .95.98-2.92-.2-.31a8.1 8.1 0 1 1 6.65 3.59Zm4.45-6.06c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06a6.6 6.6 0 0 1-1.95-1.2 7.3 7.3 0 0 1-1.35-1.68c-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.8-.2-.47-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.5.58.18 1.1.16 1.51.1.46-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28Z" />
  </svg>
);

// Plain glyphs for the other networks (lucide has been phasing out brand icons).
export default function ShareButtons({ url, title }: Props) {
  const [copied, setCopied] = useState(false);

  // WhatsApp remembers the first preview it built for a link. A small tag on the
  // shared link makes it fetch a fresh one; the page's canonical URL is unchanged.
  const waUrl = `${url}${url.includes('?') ? '&' : '?'}utm_source=whatsapp&utm_medium=share`;
  const waText = encodeURIComponent(`${title}\n${waUrl}`);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const links = [
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, label: 'f' },
    { name: 'X', href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, label: '𝕏' },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, label: 'in' },
  ];

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(url); } catch { /* clipboard blocked */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 flex-nowrap sm:flex-wrap">
      {/* WhatsApp — the main channel for this audience, so it is the big green button.
          On phones everything stays on one line: smaller buttons and a shorter label on very narrow screens. */}
      <a
        href={`https://wa.me/?text=${waText}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs sm:text-sm font-semibold shadow-sm transition active:scale-[0.97] whitespace-nowrap flex-shrink-0"
      >
        <WhatsAppIcon />
        <span className="hidden min-[400px]:inline">Share on WhatsApp</span>
        <span className="min-[400px]:hidden">WhatsApp</span>
      </a>
      <span className="text-xs font-medium text-gray-500 dark:text-gray-400 ml-1 hidden sm:inline">or</span>
      {links.map((link) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${link.name}`}
          className="w-8 h-8 sm:w-9 sm:h-9 flex-shrink-0 flex items-center justify-center rounded-full bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-[#7c3aed] hover:text-white transition text-xs font-bold"
        >
          {link.label}
        </a>
      ))}
      <button
        onClick={handleCopy}
        aria-label="Copy link"
        className="w-8 h-8 sm:w-9 sm:h-9 flex-shrink-0 flex items-center justify-center rounded-full bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-[#7c3aed] hover:text-white transition"
      >
        {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
      </button>
    </div>
  );
}
