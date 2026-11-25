'use client';

import { useSyncExternalStore } from 'react';
import Script from 'next/script';
import { hasConsent, subscribeConsent } from '../../lib/consent';

// Google Analytics 4 — loads ONLY after the visitor accepts cookies.
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-3W3D64N8DP';

export default function GoogleAnalytics() {
  const ok = useSyncExternalStore(subscribeConsent, hasConsent, () => false);

  if (!GA_ID || !ok) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}
