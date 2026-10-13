'use client';

import { AnchorHTMLAttributes } from 'react';
import { useTheme } from './ThemeProvider';
import { PORTAL_LINKS_ENABLED } from '../../lib/siteConfig';

// Every cross-app link (site -> the React portal at testgenius-portal.netlify.app)
// should go through this instead of a raw <a>. The portal is a separate
// origin, so it can never read this site's localStorage theme preference —
// without this, a user who switches to dark mode here and clicks
// Login/Register/Dashboard always lands on a jarring light-mode page. This
// appends the current theme as a query param; App.tsx on the portal side
// reads it once on load (see the isDark initializer there) and then cleans
// the param out of the URL.
interface PortalLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

export default function PortalLink({ href, ...props }: PortalLinkProps) {
  const { isDark } = useTheme();
  // Delinked: every link into the portal disappears while the master switch
  // (lib/siteConfig.ts) is off. Re-enable there — no other change needed.
  if (!PORTAL_LINKS_ENABLED) return null;
  const separator = href.includes('?') ? '&' : '?';
  const themedHref = `${href}${separator}theme=${isDark ? 'dark' : 'light'}`;
  return <a href={themedHref} {...props} />;
}
