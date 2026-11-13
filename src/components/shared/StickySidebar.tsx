'use client';

import { useEffect, useRef, useState, ReactNode } from 'react';

// Right-hand sidebar for job / article pages (laptop screens only).
// It stays in view while the page scrolls, and is NEVER cut off or scrolled inside itself:
//  - if it is shorter than the screen it sticks just under the navbar,
//  - if it is taller, it scrolls with the page until its bottom reaches the bottom of the
//    screen, then stays there (so every card can be seen).
// On phones and small screens it is a normal block below the content.
export default function StickySidebar({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [top, setTop] = useState<number | null>(null); // null = not sticky (small screens)

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const NAV = 96; // navbar + breathing room
    const update = () => {
      if (!mq.matches) { setTop(null); return; }
      const h = el.offsetHeight;
      setTop(Math.min(NAV, window.innerHeight - h - 24));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    mq.addEventListener('change', update);
    return () => { ro.disconnect(); window.removeEventListener('resize', update); mq.removeEventListener('change', update); };
  }, []);

  return (
    <aside
      ref={ref}
      className={`self-start ${className}`}
      style={top === null ? undefined : { position: 'sticky', top }}
    >
      {children}
    </aside>
  );
}
