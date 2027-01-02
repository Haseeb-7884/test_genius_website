import { getSiteSettings } from '../../lib/siteSettings';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Shield } from 'lucide-react';
import LegalCustom from '../../components/legal/LegalCustom';
import LegalLayout, { legalP as p, legalUl as ul, legalLink as link, type LegalSection } from '../../components/legal/LegalLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What information TestGenius collects (very little), how it is used, and how cookies, analytics and advertising work on the site.',
  alternates: { canonical: '/privacy' },
  openGraph: { title: 'Privacy Policy | TestGenius', url: '/privacy', type: 'website' },
};

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' });
const UPDATED = 'January 2, 2027';

export const revalidate = 3600;

const sections: LegalSection[] = [
  {
    id: 'information-we-collect', title: 'Information we collect',
    body: (
      <>
        <p className={p}><strong>Browsing and practice.</strong> You can read articles, browse jobs and practise MCQs without giving us
        any personal information. Your practice answers are not tied to a personal profile.</p>
        <p className={p}>We receive personal information only when you choose to give it to us:</p>
        <ul className={ul}>
          <li><strong>Contact form:</strong> your name, email address and message, so we can reply. The email also notes the page you wrote from and basic browser and device details, to help us understand the issue.</li>
          <li><strong>Newsletter:</strong> your email address, if you subscribe (see &ldquo;Newsletter&rdquo; below).</li>
          <li><strong>Question discussion:</strong> if you post a comment under an MCQ, your name, email address and comment. Your email address is not shown publicly.</li>
        </ul>
        <p className={p}><strong>Technical information.</strong> Like most websites, our servers receive standard technical data such as your
        browser type and IP address when a page is requested. We use it to keep the site working and secure and to limit spam.</p>
      </>
    ),
  },
  {
    id: 'how-we-use-information', title: 'How we use your information',
    body: (
      <>
        <ul className={ul}>
          <li>To reply to messages sent through the contact form or by email</li>
          <li>To send the newsletter to people who subscribed</li>
          <li>To publish and moderate comments on questions</li>
          <li>To understand which content is useful and to keep the website secure and working properly</li>
        </ul>
        <p className={p}>We do not sell your personal information.</p>
      </>
    ),
  },
  {
    id: 'cookies-analytics', title: 'Cookies and analytics',
    body: (
      <>
        <p className={p}>
          When you first visit, a banner lets you accept or reject cookies. Your choice, and your light or dark mode
          preference, are saved in your browser only.
        </p>
        <p className={p}>
          <strong>Anonymous visit counts (all visitors).</strong> To understand how the site is used, we count
          visits in our own database without cookies: the page, the type of device, operating system and
          browser, the kind of site you came from (for example a search engine or social app), how long the
          page stayed open and how far it was scrolled. Pages in one visit are grouped by a random ID that is
          kept only until you close the tab. Nothing is linked to your name, email or IP address, and this
          cannot identify you.
        </p>
        <ul className={ul}>
          <li><strong>Visitors in the EEA, UK and Switzerland:</strong> Google Analytics and advertising cookies are used only after you agree. Google&rsquo;s consent message asks you first; until then, and if you do not agree, Google receives only anonymous, cookie-free measurements and ads are not personalised (Google Consent Mode).</li>
          <li><strong>Visitors elsewhere, including Pakistan:</strong> Google Analytics may set cookies to collect anonymous usage statistics unless you reject them. You can change your choice at any time with &ldquo;Cookie Settings&rdquo; in the footer.</li>
          <li><strong>Advertising cookies (visitors outside the EEA, UK and Switzerland):</strong> Google AdSense may use cookies to show ads based on your interests. If you choose &ldquo;Reject&rdquo;, ads are shown without personalisation. You can change this at any time with &ldquo;Cookie Settings&rdquo; in the footer.</li>
        </ul>
        <p className={p}>You can also control or delete cookies from your browser settings.</p>
        <p className={p}>
          <strong>Web beacons.</strong> A web beacon is a tiny invisible image or script on a page that tells a service
          that the page was viewed. Google Analytics and Google AdSense may use web beacons together with cookies to
          count visits and measure how ads perform. They follow your cookie choice above: if you reject cookies, they
          are limited to anonymous, cookie-free measurements.
        </p>
      </>
    ),
  },
  {
    id: 'third-party-services', title: 'Third-party services',
    body: (
      <>
        <p className={p}>We use a small number of trusted services to run the website:</p>
        <ul className={ul}>
          <li><strong>Google Analytics:</strong> anonymous usage statistics, subject to your cookie choice</li>
          <li><strong>Google AdSense:</strong> advertising (see &ldquo;Advertising&rdquo; below)</li>
          <li><strong>EmailJS:</strong> delivers contact-form messages to our inbox</li>
          <li><strong>Brevo:</strong> stores newsletter subscribers and sends the newsletter</li>
          <li><strong>Google Sign-In:</strong> an optional &ldquo;Continue with Google&rdquo; button on the newsletter pop-up, used only to subscribe; we receive only your verified email address. It does not create an account on TestGenius.</li>
          <li><strong>Supabase:</strong> the open-source database software that stores our content, comments and anonymous page-view counts. We run it ourselves on our own server, so this data is not handed to a separate database company.</li>
          <li><strong>Hostinger:</strong> the company that hosts our server</li>
        </ul>
      </>
    ),
  },
  {
    id: 'advertising', title: 'Advertising (Google AdSense)',
    body: (
      <>
        <p className={p}>
          TestGenius may display advertisements served by Google AdSense and other third-party ad vendors.
          Third party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to your
          website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads to
          your users based on their visit to your sites and/or other sites on the Internet.
        </p>
        <p className={p}>
          You can opt out of personalised advertising by visiting{' '}
          <a href="https://www.google.com/settings/ads" className={link} rel="noopener noreferrer" target="_blank">Google Ads Settings</a>, or
          opt out of some third-party vendors&apos; use of cookies by visiting{' '}
          <a href="https://www.aboutads.info/choices/" className={link} rel="noopener noreferrer" target="_blank">aboutads.info</a>.
        </p>
      </>
    ),
  },
  {
    id: 'newsletter', title: 'Newsletter',
    body: (
      <p className={p}>
        If you subscribe to our newsletter, we use your email address only to send you new jobs, articles and
        updates from TestGenius. Your address is stored with our email service provider (Brevo) and is never
        sold. Every email contains an unsubscribe link, and you can also ask us to remove you at any time via
        our <Link prefetch={false} href="/contact" className={link}>contact page</Link>.
      </p>
    ),
  },
  {
    id: 'data-security', title: 'Data storage and security',
    body: (
      <p className={p}>
        Information you send us is kept on secured servers over encrypted connections, and access is limited to
        the TestGenius team. No online service can guarantee absolute security, but we take reasonable steps to
        protect your information.
      </p>
    ),
  },
  {
    id: 'your-rights', title: 'Your rights',
    body: (
      <>
        <p className={p}>You may ask us to:</p>
        <ul className={ul}>
          <li>Tell you what personal information we hold about you</li>
          <li>Correct or delete it, including a comment or a newsletter subscription</li>
        </ul>
        <p className={p}>To make a request, write to <a href="mailto:support@testgenius.pk" className={link}>support@testgenius.pk</a> or use
        our <Link prefetch={false} href="/contact" className={link}>contact page</Link>.</p>
      </>
    ),
  },
  {
    id: 'childrens-privacy', title: "Children's privacy",
    body: (
      <p className={p}>
        TestGenius is a study website and we do not knowingly collect personal information from young children.
        If you believe a child has sent us personal information, please contact us so we can remove it.
      </p>
    ),
  },
  {
    id: 'changes', title: 'Changes to this policy',
    body: (
      <p className={p}>
        We may update this Privacy Policy from time to time. Changes will be reflected by updating the
        &ldquo;Last updated&rdquo; date at the top of this page.
      </p>
    ),
  },
];

export default async function PrivacyPage() {
  const st = await getSiteSettings();
  const custom = st.legal_privacy_html;
  const jsonLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Privacy Policy', url: 'https://testgenius.pk/privacy' };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {custom ? (
        <LegalCustom html={custom} icon={<Shield className="w-3.5 h-3.5" />} title="Privacy Policy" subtitle="What we collect, why we collect it, and the choices you have." updated={st.legal_privacy_updated ? fmtDate(st.legal_privacy_updated) : UPDATED} defaultIntro={<>TestGenius is a free website for MCQ practice, exam-preparation articles and job listings. This page explains what we collect and the choices you have.</>} whatsapp={st.whatsapp_number} />
      ) : (
        <LegalLayout
          icon={<Shield className="w-3.5 h-3.5" />}
          title="Privacy Policy"
          subtitle="What we collect, why we collect it, and the choices you have. Short answer: very little."
          updated={UPDATED}
          intro={<>TestGenius is a free website for MCQ practice, exam-preparation articles and job listings. You do not need an account to use it, and we collect very little information about visitors. This page explains exactly what we collect, why, and the choices you have.</>}
          sections={sections}
          whatsapp={st.whatsapp_number}
          contactNote="Ask us about your data, a comment or a newsletter subscription."
        />
      )}
    </>
  );
}
