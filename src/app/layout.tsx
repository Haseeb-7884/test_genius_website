import type { Metadata } from 'next';
import { ThemeProvider } from '../components/layout/ThemeProvider';
import AuthSessionProvider from '../components/layout/AuthSessionProvider';
import SmoothScroll from '../components/layout/SmoothScroll';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GeniChatWidget from '../components/shared/GeniChatWidget';
import PageViewTracker from '../components/shared/PageViewTracker';
import './globals.css';

// Site-wide default metadata — individual pages can override any of this
// via their own generateMetadata export (the home page does, below).
export const metadata: Metadata = {
  title: {
    default: 'TestGenius — Free MCQ Learning Platform for Pakistan',
    template: '%s | TestGenius',
  },
  description: 'Practice verified MCQs for NTS, CSS, and university admissions. Read expert exam guides and find your next career opportunity — all free to join.',
  metadataBase: new URL('https://testgenius.pk'),
  alternates: { canonical: '/' },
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
      },
      {
        '@type': 'WebSite',
        name: 'TestGenius',
        url: 'https://testgenius.pk',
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-gray-50 dark:bg-[#0f172a] flex flex-col" suppressHydrationWarning>
        <AuthSessionProvider>
          <ThemeProvider>
            <SmoothScroll />
            <PageViewTracker />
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