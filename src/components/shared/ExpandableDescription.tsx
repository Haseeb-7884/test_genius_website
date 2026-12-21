'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { X } from 'lucide-react';

interface Props {
  text: string;
  /** Heading of the pop-up (the category or subject name). */
  title: string;
  className?: string;
  /** Spacing around the whole block (for example "mb-6"), kept off the text so the link sits right under it. */
  wrapperClassName?: string;
  /**
   * Laptops and large screens: cut the text to about 4 lines with a "Read more" link at the end of the
   * last line, opening the full text in a wide, short pop-up in the centre. Off = shown in full (as before).
   */
  desktopClamp?: boolean;
}

// Page intro text.
// - Phones: a long text is cut to 3 lines and "View explanation" opens the full text in a bottom sheet.
// - Laptops (only where desktopClamp is on): cut to 4 lines; "Read more" opens a centred pop-up.
// The full text always stays in the page itself (only visually cut), so Google still reads all of it.
export default function ExpandableDescription({ text, title, className = '', wrapperClassName = '', desktopClamp = false }: Props) {
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false); // laptop: text is longer than 4 lines
  const textRef = useRef<HTMLParagraphElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const long = text.length > 150;

  // Laptop: show "Read more" only when the text really runs past 4 lines at the current width.
  useLayoutEffect(() => {
    if (!desktopClamp) return;
    const el = textRef.current;
    if (!el) return;
    const check = () => setOverflows(window.innerWidth >= 768 && el.scrollHeight > el.clientHeight + 2);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [desktopClamp, text]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const clamp = [long ? 'line-clamp-3' : '', desktopClamp ? 'md:line-clamp-4' : long ? 'md:line-clamp-none' : ''].filter(Boolean).join(' ');

  // Laptop, long text: hide the right half of the 4th line with a mask on the TEXT itself (no cover box),
  // so the page background shows through unchanged — no white patch on any background or in dark mode.
  // Layer 1 keeps lines 1-3 fully visible; layer 2 keeps the left half of line 4 and fades out before the middle.
  const half4thLine: CSSProperties | undefined = desktopClamp && overflows ? {
    WebkitMaskImage: 'linear-gradient(#000, #000), linear-gradient(to right, #000 calc(50% - 2.5rem), transparent calc(50% - 0.75rem))',
    maskImage: 'linear-gradient(#000, #000), linear-gradient(to right, #000 calc(50% - 2.5rem), transparent calc(50% - 0.75rem))',
    WebkitMaskSize: '100% calc(100% - 1lh), 100% 1lh',
    maskSize: '100% calc(100% - 1lh), 100% 1lh',
    WebkitMaskPosition: 'top left, bottom left',
    maskPosition: 'top left, bottom left',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
  } : undefined;

  return (
    <div className={wrapperClassName}>
      <div className="relative">
        <p ref={textRef} className={`${className} ${clamp}`.trim()} style={half4thLine}>{text}</p>
        {/* Laptop: "… Read more" starts in the middle of the 4th line. No background, so nothing to mismatch. */}
        {desktopClamp && overflows && (
          <span className="hidden md:flex absolute bottom-0 left-1/2 -ml-2 items-end">
            <span aria-hidden="true" className="text-gray-600 dark:text-gray-400">…&nbsp;</span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="cursor-pointer font-semibold text-[#7c3aed] dark:text-purple-300 underline underline-offset-2 hover:text-[#6d28d9] dark:hover:text-purple-200"
            >
              Read more
            </button>
          </span>
        )}
      </div>
      {long && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="cursor-pointer md:hidden mt-1.5 text-sm font-semibold text-[#7c3aed] dark:text-purple-300 underline underline-offset-2"
        >
          View explanation
        </button>
      )}
      {open && (
        // Phones: bottom sheet. Laptops: centred, wide and short pop-up.
        <div className="fixed inset-0 z-[80] flex items-end md:items-center justify-center md:p-6" role="dialog" aria-modal="true" aria-label={`About ${title}`}>
          <div className="absolute inset-0 bg-black/50 cursor-pointer" onClick={() => setOpen(false)} />
          {/* Header (title + X) stays fixed at the top; only the text below it scrolls. */}
          <div className="relative w-full max-h-[80vh] md:max-h-[60vh] md:max-w-4xl flex flex-col overflow-hidden rounded-t-2xl md:rounded-2xl bg-white dark:bg-[#1e293b] shadow-2xl">
            <div className="flex-shrink-0 flex items-start justify-between gap-3 px-5 md:px-7 pt-5 md:pt-6 pb-3 border-b border-gray-100 dark:border-white/10">
              <h2 className="text-lg md:text-xl font-bold text-[#1e3a5f] dark:text-white">{title}</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="cursor-pointer p-1.5 -mr-1 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 md:px-7 pt-3 pb-5 md:pb-7">
              <p className="text-sm md:text-base leading-relaxed text-gray-700 dark:text-gray-300 whitespace-pre-line">{text}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
