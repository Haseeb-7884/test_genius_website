'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackPageView } from '../../lib/trackPageView';
import { CONSENT_EVENT } from '../../lib/consent';

/**
 * Mounted once in the root layout — logs a page_views row on first load and
 * on every client-side route change (App Router navigations don't trigger a
 * fresh server render, so this has to be a client-side effect keyed off the
 * pathname rather than something done during SSR). Renders nothing.
 */
export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    trackPageView(pathname);
    // If the visitor accepts cookies on this page, count this page too.
    const on = () => trackPageView(pathname);
    window.addEventListener(CONSENT_EVENT, on);
    return () => window.removeEventListener(CONSENT_EVENT, on);
  }, [pathname]);

  return null;
}
