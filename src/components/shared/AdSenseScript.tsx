'use client';

import { usePathname } from 'next/navigation';
import { ADSENSE_PUB_ID } from '../../lib/adsense';

// Google AdSense loader. Rendered on every page EXCEPT the interactive practice sessions
// (/subject/<slug>/practice), which are not content pages and must not carry ads.
// It is a plain async <script> (no next/script data attributes, which AdSense flags); React hoists
// it into <head> and loads it once. It is still in the server HTML of every other page, so AdSense
// sees the code on the site. The google-adsense-account meta tag (root layout) stays on every page.
const PRACTICE_RE = /^\/subject\/[^/]+\/practice(\/|$)/;

export default function AdSenseScript() {
  const pathname = usePathname() || '/';
  if (PRACTICE_RE.test(pathname)) return null;
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${ADSENSE_PUB_ID}`}
      crossOrigin="anonymous"
    />
  );
}
