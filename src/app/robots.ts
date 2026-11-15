import type { MetadataRoute } from 'next';

// Blocks crawling of every login-gated or purely functional route — these
// live in the separate React app (proxied through this same domain) and
// have zero SEO value since Google can never actually see behind the login
// wall anyway. Keeps crawl budget focused on the public pages that matter.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // SEO-tool bots add load and cost but bring no visitors.
      { userAgent: ['AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'PetalBot', 'Bytespider', 'BLEXBot', 'DataForSeoBot'], disallow: '/' },
      // AdSense / ad-quality crawlers must reach every public page.
      { userAgent: ['Mediapartners-Google', 'AdsBot-Google'], allow: '/' },
      {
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
        // Search / sort variants are endless duplicate pages — each one runs a server function.
        '/*?search=', '/*&search=', '/*?sort=', '/*&sort=',
      ],
      },
    ],
    sitemap: 'https://testgenius.pk/sitemap.xml',
  };
}