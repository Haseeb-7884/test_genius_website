'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

// Thin top progress bar that starts the moment an internal link is clicked and
// finishes when the new page has arrived — instant visual feedback, so the site
// never feels frozen while the next page loads. No extra libraries.
function Bar() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const start = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (timer.current) clearInterval(timer.current);
    setVisible(true); setWidth(12);
    // Creeps toward 85% and waits there until the page actually arrives.
    timer.current = setInterval(() => setWidth((w) => (w < 85 ? w + (90 - w) * 0.12 : w)), 150);
  };
  const finish = () => {
    if (timer.current) { clearInterval(timer.current); timer.current = null; }
    setWidth(100);
    hideTimer.current = setTimeout(() => { setVisible(false); setWidth(0); }, 250);
  };

  // New page arrived.
  useEffect(() => { finish(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [pathname, search]);

  // Link clicked.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return; // same page / #anchor
      start();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  if (!visible) return null;
  return (
    <div aria-hidden="true" className="fixed top-0 left-0 right-0 z-[100] h-[3px] pointer-events-none">
      <div className="h-full bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#38bdf8] shadow-[0_0_8px_rgba(124,58,237,0.7)] transition-[width] duration-200 ease-out" style={{ width: `${width}%` }} />
    </div>
  );
}

export default function NavProgress() {
  return <Suspense fallback={null}><Bar /></Suspense>;
}
