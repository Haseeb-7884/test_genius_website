import type { Metadata } from 'next';
import { ThemeProvider } from '../components/layout/ThemeProvider';
import AuthSessionProvider from '../components/layout/AuthSessionProvider';
import SmoothScroll from '../components/layout/SmoothScroll';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GeniChatWidget from '../components/shared/GeniChatWidget';
import NavProgress from '../components/layout/NavProgress';
import PageViewTracker from '../components/shared/PageViewTracker';
import CookieConsent from '../components/shared/CookieConsent';
import GoogleAnalytics from '../components/shared/GoogleAnalytics';
import { ADSENSE_PUB_ID } from '../lib/adsense';
import NewsletterPrompt from '../components/shared/NewsletterPrompt';
import AnnouncementBar from '../components/layout/AnnouncementBar';
import { getSiteSettings } from '../lib/siteSettings';
import { fetchFooterLatest } from '../lib/data';
import './globals.css';

// Site-wide default metadata — individual pages can override any of this
// via their own generateMetadata export (the home page does, below).
export async function generateMetadata(): Promise<Metadata> {
  const st = await getSiteSettings();
  return {
  title: {
    default: `${st.site_title} — ${st.site_tagline}`,
    template: `%s | ${st.site_title}`,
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
  // Ties the site to the AdSense account (same publisher ID as ads.txt).
  other: { 'google-adsense-account': `ca-${ADSENSE_PUB_ID}` },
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
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [st, latest] = await Promise.all([getSiteSettings(), fetchFooterLatest().catch(() => ({ blogs: [], jobs: [] }))]);
  const socialLinks = [st.facebook_url, st.instagram_url, st.linkedin_url, st.youtube_url].filter(Boolean);
  // Site-wide structured data — helps Google understand this is an
  // organization/website (not just generic content), which can influence
  // how the site appears in search results (sitelinks, knowledge panel).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: st.site_title,
        url: 'https://testgenius.pk',
        // Was pointing at /logo.png, which doesn't exist anywhere in
        // /public — a 404'ing logo reference actively hurts eligibility
        // for Google's Organization/Logo rich results. apple-icon.png is
        // a real file (180x180, well above Google's 112x112 minimum).
        logo: 'https://testgenius.pk/apple-icon.png',
        description: 'Free MCQ practice website for NTS, CSS, PPSC, FPSC and university admission tests in Pakistan, with exam-prep articles and the latest job openings.',
        sameAs: socialLinks,
        areaServed: { '@type': 'Country', name: 'Pakistan' },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: st.contact_phone.replace(/\s+/g, '-'),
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
          target: 'https://testgenius.pk/search?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Ads stay non-personalised until the visitor accepts cookies. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{window.adsbygoogle=window.adsbygoogle||[];if(localStorage.getItem('tg_consent')!=='granted'){window.adsbygoogle.requestNonPersonalizedAds=1}}catch(e){}",
          }}
        />
        {/* Google AdSense — loads on every page (publisher ID in lib/adsense.ts). */}
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${ADSENSE_PUB_ID}`}
          crossOrigin="anonymous"
        />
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
            <CookieConsent />
            <AnnouncementBar text={st.announcement_text} link={st.announcement_link} />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer
              latest={latest}
              contactEmail={st.contact_email}
              contactPhone={st.contact_phone}
              whatsappNumber={st.whatsapp_number}
              social={{ facebook: st.facebook_url, instagram: st.instagram_url, linkedin: st.linkedin_url, youtube: st.youtube_url }}
            />
            <GeniChatWidget />
            <NewsletterPrompt />
          </ThemeProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}