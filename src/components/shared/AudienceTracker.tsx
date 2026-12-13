'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { applyOwnerSwitch, shouldSkipCounting, startPageView } from '../../lib/audience';

// Counts real visitors for the admin "Organic Traffic" page (see lib/audience.ts). Renders nothing.
// One page view per pathname; the previous page is closed (time + scroll saved) when the page changes.
export default function AudienceTracker() {
  const pathname = usePathname();

  useEffect(() => { applyOwnerSwitch(); }, []);

  useEffect(() => {
    if (!pathname || shouldSkipCounting()) return;
    // Let the page settle first so a quick bounce-redirect is not counted twice.
    let stop: (() => void) | undefined;
    const t = window.setTimeout(() => { stop = startPageView(pathname); }, 400);
    return () => { window.clearTimeout(t); stop?.(); };
  }, [pathname]);

  return null;
}
