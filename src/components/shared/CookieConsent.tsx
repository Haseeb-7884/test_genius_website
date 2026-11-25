'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Cookie } from 'lucide-react';
import { getConsent, setConsent, subscribeConsent, CONSENT_OPEN_EVENT } from '../../lib/consent';

// First-visit banner. Reject = no analytics, no tracking, non-personalised ads only.
export default function CookieConsent() {
  // Server snapshot 'granted' = no banner in the server HTML (no flash).
  const saved = useSyncExternalStore(subscribeConsent, getConsent, () => 'granted');
  const [force, setForce] = useState(false);

  useEffect(() => {
    const f = () => setForce(true);
    window.addEventListener(CONSENT_OPEN_EVENT, f);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, f);
  }, []);

  const open = saved === null || force;
  if (!open) return null;

  const choose = (c: 'granted' | 'denied') => { setConsent(c); setForce(false); };

  return (
    <div role="dialog" aria-label="Cookie consent" className="fixed bottom-0 inset-x-0 z-[60] p-3 sm:p-4">
      <div className="max-w-3xl mx-auto bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-white/10 shadow-2xl rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-start gap-3 flex-1">
          <Cookie className="w-6 h-6 text-[#7c3aed] flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            We use cookies for analytics and to show ads. Accept to allow analytics and personalised ads, or reject to keep them off.{' '}
            <Link prefetch={false} href="/privacy" className="text-[#7c3aed] underline">Privacy Policy</Link>
          </p>
        </div>
        <div className="flex gap-2 sm:flex-shrink-0">
          <button onClick={() => choose('denied')} className="flex-1 sm:flex-none px-5 py-2 text-sm font-medium rounded-full border border-gray-300 dark:border-white/20 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 transition">Reject</button>
          <button onClick={() => choose('granted')} className="flex-1 sm:flex-none px-5 py-2 text-sm font-medium rounded-full bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white hover:opacity-90 transition">Accept</button>
        </div>
      </div>
    </div>
  );
}
