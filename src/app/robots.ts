import type { MetadataRoute } from 'next';

// Blocks crawling of every login-gated or purely functional route — these
// live in the separate React app (proxied through this same domain) and
// have zero SEO value since Google can never actually see behind the login
// wall anyway. Keeps crawl budget focused on the public pages that matter.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin', '/admin/*',
        '/enroller', '/enroller/*',
        '/dashboard', '/dashboard/*',
        '/login', '/register',
        '/quiz/*', '/results/*',
        '/auth/*',
        '/api/',
      ],
    },
    sitemap: 'https://testgenius.pk/sitemap.xml',
  };
}