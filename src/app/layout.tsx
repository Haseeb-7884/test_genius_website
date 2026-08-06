import type { Metadata } from 'next';
import { ThemeProvider } from '../components/layout/ThemeProvider';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GeniChatWidget from '../components/shared/GeniChatWidget';
import PageViewTracker from '../components/shared/PageViewTracker';
import './globals.css';

// Site-wide default metadata — individual pages can override any of this
// via their own generateMetadata export (the home page does, below).
export const metadata: Metadata = {
  title: {
    default: 'TestGenius — Free MCQ Learning Platform',
    template: '%s | TestGenius',
  },
  description: 'Practice dynamic MCQ quizzes, read expert articles, and find your next career opportunity — all in one place. Free to join.',
  metadataBase: new URL('https://testgenius.pk'),
  alternates: { canonical: '/' },
  openGraph: {
    siteName: 'TestGenius',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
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
        logo: 'https://testgenius.pk/logo.png',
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
        <ThemeProvider>
          <PageViewTracker />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <GeniChatWidget />
        </ThemeProvider>
      </body>
    </html>
  );
}