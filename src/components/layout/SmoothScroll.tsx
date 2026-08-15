'use client';

import { useEffect, useState } from 'react';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';

// Lenis, not Locomotive Scroll — same "buttery smooth scroll" feel, but
// far lighter and actively maintained (Locomotive Scroll v4 is largely
// stagnant and known for scroll-hijack side effects). Two defaults here
// specifically protect the performance promise made elsewhere on this
// site (WhyTestGenius: "Mobile-First — built for slower connections"):
//
// 1. Touch/mobile scroll is left completely native — Lenis's `syncTouch`
//    option defaults to `false`, so phones (the actual majority of this
//    audience, on 4G) never pay any smooth-scroll cost at all. Only
//    desktop mouse-wheel scrolling gets the eased/lerp treatment.
// 2. `prefers-reduced-motion` is checked before Lenis is even mounted —
//    if set, this component renders nothing and the page falls back to
//    plain native scrolling. This is both an accessibility requirement
//    and a reasonable proxy for "skip the extra JS work."
//
// `root` on <ReactLenis> means it attaches directly to the existing
// <html> element — no wrapper divs, no restructuring of Navbar/main/
// Footer, so nothing about the existing layout or its CSS changes.
export default function SmoothScroll() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setEnabled(!mq.matches);

    // Respect a mid-session OS-level change too, not just the initial value.
    const handler = (e: MediaQueryListEvent) => setEnabled(!e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  if (!enabled) return null;

  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        // Lets plain <a href="#id"> anchor links keep working smoothly —
        // without this, Lenis silently blocks native anchor jumping.
        anchors: true,
        // Stops any in-flight smooth-scroll animation the instant an
        // internal <Link> is clicked, instead of letting it keep
        // animating into the next page's content (the well-known Lenis +
        // Next.js App Router "lands scrolled halfway down" bug).
        stopInertiaOnNavigate: true,
        lerp: 0.1,
      }}
    />
  );
}
