'use client';

import { ADSENSE_PUB_ID } from '../../lib/adsense';

// Google AdSense loader, on every page. Practice pages (/subject/<slug>/practice) carry only our own
// three manual units (components/shared/AdSlot.tsx), placed well away from the answer buttons.
// It is a plain async <script> (no next/script data attributes, which AdSense flags); React hoists
// it into <head> and loads it once. It is still in the server HTML of every other page, so AdSense
// sees the code on the site. The google-adsense-account meta tag (root layout) stays on every page.
export default function AdSenseScript() {
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${ADSENSE_PUB_ID}`}
      crossOrigin="anonymous"
    />
  );
}
