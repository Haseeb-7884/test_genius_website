import type { Metadata } from 'next';
import { ThemeProvider } from '../components/layout/ThemeProvider';
import AuthSessionProvider from '../components/layout/AuthSessionProvider';
import SmoothScroll from '../components/layout/SmoothScroll';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GeniChatWidget from '../components/shared/GeniChatWidget';
import NavProgress from '../components/layout/NavProgress';
import PageViewTracker from '../components/shared/PageViewTracker';
import GoogleAnalytics from '../components/shared/GoogleAnalytics';
import { SOCIAL_LINKS } from '../lib/siteConfig';
import './globals.css';

// Site-wide default metadata — individual pages can override any of this
// via their own generateMetadata export (the home page does, below).
export const metadata: Metadata = {
  title: {
    default: 'TestGenius — Free MCQ Learning Platform for Pakistan',
    template: '%s | TestGenius',
  },
  description: 'Practice verified MCQs for NTS, CSS, and university admissions in Pakistan. Read expert exam guides and find your next career opportunity — free, no signup needed.',
  metadataBase: new URL('https://testgenius.pk'),
  // NOTE: no site-wide canonical here on purpose. A canonical set in the root
  // layout is inherited by every page that doesn't define its own, which
  // tells Google "this page is a copy of the homepage" and gets it dropped
  // from the index. Every page sets its own canonical (home, categories,
  // subjects, blog, jobs…).
  // Search Console / Bing ownership tags — set the env vars on the host to
  // activate (values come from the verification screens; nothing to deploy
  // besides the env var).
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
  openGraph: {
    siteName: 'TestGenius',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'TestGenius — Free MCQ Practice for Pakistan' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Site-wide structured data — helps Google understand this is an
  // organization/website (not just generic content), which can influence
  // how the site appears in search results (sitelinks, knowledge panel).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'TestGenius',
        url: 'https://testgenius.pk',
        // Was pointing at /logo.png, which doesn't exist anywhere in
        // /public — a 404'ing logo reference actively hurts eligibility
        // for Google's Organization/Logo rich results. apple-icon.png is
        // a real file (180x180, well above Google's 112x112 minimum).
        logo: 'https://testgenius.pk/apple-icon.png',
        description: 'Free MCQ practice website for NTS, CSS, PPSC, FPSC and university admission tests in Pakistan, with exam-prep articles and the latest job openings.',
        sameAs: Object.values(SOCIAL_LINKS),
        areaServed: { '@type': 'Country', name: 'Pakistan' },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+92-300-4439221',
          contactType: 'customer support',
          areaServed: 'PK',
          availableLanguage: ['English', 'Urdu'],
        },
      },
      {
        '@type': 'WebSite',
        name: 'TestGenius',
        url: 'https://testgenius.pk',
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://testgenius.pk/categories?search={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* AdSense: only loads once the owner sets NEXT_PUBLIC_ADSENSE_PUB_ID (e.g. pub-1234567890123456) in Netlify. */}
        {process.env.NEXT_PUBLIC_ADSENSE_PUB_ID && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${process.env.NEXT_PUBLIC_ADSENSE_PUB_ID}`}
            crossOrigin="anonymous"
          />
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-gray-50 dark:bg-[#0f172a] flex flex-col" suppressHydrationWarning>
        <AuthSessionProvider>
          <ThemeProvider>
            <SmoothScroll />
            <NavProgress />
            <PageViewTracker />
            <GoogleAnalytics />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <GeniChatWidget />
          </ThemeProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}