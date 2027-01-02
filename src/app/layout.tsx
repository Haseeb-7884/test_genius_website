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
import AdSenseScript from '../components/shared/AdSenseScript';
import AudienceTracker from '../components/shared/AudienceTracker';
import { ADSENSE_PUB_ID } from '../lib/adsense';

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-3W3D64N8DP';
import NewsletterPrompt from '../components/shared/NewsletterPrompt';
import AnnouncementBar from '../components/layout/AnnouncementBar';
import { getSiteSettings } from '../lib/siteSettings';
import './globals.css';

// Site-wide default metadata — individual pages can override any of this
// via their own generateMetadata export (the home page does, below).
export async function generateMetadata(): Promise<Metadata> {
  const st = await getSiteSettings();
  return {
  title: {
    default: `${st.site_title} - ${st.site_tagline}`,
    template: `%s | ${st.site_title}`,
  },
  description: 'Practice verified MCQs with explanations for FPSC, PPSC, NTS, CSS and other university admissions across Pakistan. Free exam guides and jobs, no signup.',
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
  // Ties the site to the AdSense account for the application review (ads.txt is served at /ads.txt).
  other: { 'google-adsense-account': `ca-${ADSENSE_PUB_ID}` },
  openGraph: {
    siteName: 'TestGenius',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'TestGenius - Free MCQ Practice for Pakistan' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.png'],
  },
};
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const st = await getSiteSettings();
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
        {/* Google Analytics 4 with Consent Mode v2, by region:
            - EEA, UK and Switzerland (where prior consent is required): everything starts DENIED until the visitor accepts.
            - Everywhere else (including Pakistan): analytics and personalised ads are on by default (prior consent is
              not required there); Reject turns both off.
            A saved choice always wins: Reject turns everything off, Accept turns everything on (see lib/consent.ts). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',wait_for_update:500});
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500,region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']});
try{var c=localStorage.getItem('tg_consent');if(c==='granted'){gtag('consent','update',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});}else if(c==='denied'){gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});}}catch(e){}
gtag('js',new Date());gtag('config','${GA_ID}');`,
          }}
        />
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
        {/* Ads become non-personalised only for a visitor who chose Reject. (EEA/UK/CH visitors are handled
            by Google's own consent message, set up in AdSense > Privacy and messaging.) */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{window.adsbygoogle=window.adsbygoogle||[];if(localStorage.getItem('tg_consent')==='denied'){window.adsbygoogle.requestNonPersonalizedAds=1}}catch(e){}",
          }}
        />
        {/* Google AdSense on every page (practice pages: only our manual units, see components/shared/AdSlot.tsx). */}
        <AdSenseScript />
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
            <AudienceTracker />
            <CookieConsent />
            <AnnouncementBar text={st.announcement_text} link={st.announcement_link} />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer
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