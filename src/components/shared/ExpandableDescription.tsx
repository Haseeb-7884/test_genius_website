'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface Props {
  text: string;
  /** Heading of the pop-up (the category or subject name). */
  title: string;
  className?: string;
  /** Spacing around the whole block (for example "mb-6"), kept off the text so the link sits right under it. */
  wrapperClassName?: string;
}

// Page intro text. On laptops and large screens it is shown in full, exactly as before.
// On phones a long text would push the MCQs far down the screen, so it is cut to 3 lines and
// a "View explanation" link opens the full text in a pop-up. The full text stays in the page
// itself (only visually cut), so Google still reads all of it.
export default function ExpandableDescription({ text, title, className = '', wrapperClassName = '' }: Props) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const long = text.length > 150;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const onResize = () => { if (window.innerWidth >= 768) setOpen(false); };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <div className={wrapperClassName}>
      <p className={`${className} ${long ? 'line-clamp-3 md:line-clamp-none' : ''}`.trim()}>{text}</p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="md:hidden mt-1.5 text-sm font-semibold text-[#7c3aed] dark:text-purple-300 underline underline-offset-2"
        >
          View explanation
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center md:hidden" role="dialog" aria-modal="true" aria-label={`About ${title}`}>
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative w-full max-h-[80vh] overflow-y-auto rounded-t-2xl bg-white dark:bg-[#1e293b] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 mb-3">
              <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white">{title}</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="p-1.5 -mr-1 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 whitespace-pre-line">{text}</p>
          </div>
        </div>
      )}
    </div>
  );
}
