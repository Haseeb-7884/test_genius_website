import { getSiteSettings } from '../../lib/siteSettings';
import { sanitizeHtml } from '../../lib/sanitizeHtml';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Shield } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What information TestGenius collects (very little), how it is used, and how cookies, analytics and advertising work on the site.',
  alternates: { canonical: '/privacy' },
  openGraph: { title: 'Privacy Policy | TestGenius', url: '/privacy', type: 'website' },
};

const h2 = 'text-xl font-bold text-[#1e3a5f] dark:text-white mt-8 mb-3';
const p = 'text-gray-600 dark:text-gray-300 leading-relaxed mb-4';
const ul = 'list-disc pl-6 space-y-2 mb-4 text-gray-600 dark:text-gray-300';
const link = 'text-[#7c3aed] hover:underline font-medium';


const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' });

export const revalidate = 86400;

export default async function PrivacyPage() {
  const st = await getSiteSettings();
  const custom = st.legal_privacy_html;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Privacy Policy',
    url: 'https://testgenius.pk/privacy',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="relative bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-14 px-4 overflow-hidden border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto relative">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-4">
            <Shield className="w-3.5 h-3.5" /> Legal
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">Privacy Policy</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Last updated: {custom && st.legal_privacy_updated ? fmtDate(st.legal_privacy_updated) : 'December 8, 2026'}</p>
        </div>
      </div>

      {custom ? (
        <div className="max-w-7xl mx-auto px-4 py-12 tg-legal" dangerouslySetInnerHTML={{ __html: sanitizeHtml(custom) }} />
      ) : (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <p className={p}>
          TestGenius is a free website for MCQ practice, exam-preparation articles and job listings. You do not need
          an account to use it, and we collect very little information about visitors. This policy explains exactly
          what we collect, why, and the choices you have.
        </p>

        <h2 className={h2}>1. Information We Collect</h2>
        <p className={p}><strong>Browsing and practice</strong> — you can read articles, browse jobs and practise MCQs without
        giving us any personal information. Your practice answers are not tied to a personal profile.</p>
        <p className={p}>We receive personal information only when you choose to give it to us:</p>
        <ul className={ul}>
          <li><strong>Contact form</strong> — your name, email address and message, so we can reply. The email also notes the page you wrote from and basic browser/device details to help us understand the issue.</li>
          <li><strong>Newsletter</strong> — your email address, if you subscribe (see section 7).</li>
          <li><strong>Question discussion</strong> — if you post a comment under an MCQ, your name, email address and comment. Your email address is not shown publicly.</li>
        </ul>
        <p className={p}><strong>Technical information</strong> — like most websites, our servers receive standard technical data such as
        browser type and IP address when pages are requested. We use it to keep the site working, secure and to limit
        spam. With your consent, we also count page views (see section 3).</p>

        <h2 className={h2}>2. How We Use Your Information</h2>
        <ul className={ul}>
          <li>To reply to messages sent through the contact form or by email</li>
          <li>To send the newsletter to people who subscribed</li>
          <li>To publish and moderate comments on questions</li>
          <li>To understand which content is useful and to keep the website secure and working properly</li>
        </ul>
        <p className={p}>We do not sell your personal information.</p>

        <h2 className={h2}>3. Cookies and Analytics</h2>
        <p className={p}>
          When you first visit, a banner lets you accept or reject cookies. Your choice, and your light/dark mode
          preference, are saved in your browser only. If you accept, we count page views on our own database using
          a random session ID that is not linked to your name or email, and Google Analytics may set cookies to
          collect anonymous usage statistics. If you reject, we do not count your page views, and Google Analytics
          receives only anonymous, cookie-free measurements (Google Consent Mode).
        </p>
        <p className={p}>
          You can also control or delete cookies from your browser settings.
        </p>

        <h2 className={h2}>4. Third-Party Services</h2>
        <p className={p}>We use a small number of trusted services to run the website:</p>
        <ul className={ul}>
          <li><strong>Google Analytics</strong> — anonymous usage statistics (subject to your cookie choice)</li>
          <li><strong>Google AdSense</strong> — advertising (see section 5)</li>
          <li><strong>EmailJS</strong> — delivers contact-form messages to our inbox</li>
          <li><strong>Brevo</strong> — stores newsletter subscribers and sends the newsletter</li>
          <li><strong>Google Sign-In</strong> — an optional shortcut on the newsletter form; we receive only the verified email address</li>
        </ul>

        <h2 className={h2}>5. Advertising (Google AdSense)</h2>
        <p className={p}>
          TestGenius may display advertisements served by Google AdSense and other third-party ad vendors.
          Third party vendors, including Google, use cookies to serve ads based on a user's prior visits to your
          website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to
          your users based on their visit to your sites and/or other sites on the Internet.
        </p>
        <p className={p}>
          You can opt out of personalised advertising by visiting{' '}
          <a href="https://www.google.com/settings/ads" className={link} rel="noopener noreferrer" target="_blank">Google Ads Settings</a>, or
          opt out of some third-party vendors' use of cookies by visiting{' '}
          <a href="https://www.aboutads.info/choices/" className={link} rel="noopener noreferrer" target="_blank">aboutads.info</a>.
        </p>

        <h2 className={h2}>6. Data Storage &amp; Security</h2>
        <p className={p}>
          Information you send us is kept on secured servers over encrypted connections, and access is limited to
          the TestGenius team. No online service can guarantee absolute security, but we take reasonable steps to
          protect your information.
        </p>

        <h2 className={h2}>7. Newsletter</h2>
        <p className={p}>
          If you subscribe to our newsletter, we use your email address only to send you new jobs, articles and
          updates from TestGenius. Your address is stored with our email service provider (Brevo) and is never
          sold. Every email contains an unsubscribe link, and you can also ask us to remove you at any time via
          our <Link prefetch={false} href="/contact" className={link}>contact page</Link>.
        </p>

        <h2 className={h2}>8. Your Rights</h2>
        <p className={p}>You may ask us to:</p>
        <ul className={ul}>
          <li>Tell you what personal information we hold about you</li>
          <li>Correct or delete it, including a comment or newsletter subscription</li>
        </ul>
        <p className={p}>To make a request, write to <a href="mailto:support@testgenius.pk" className={link}>support@testgenius.pk</a> or use our <Link prefetch={false} href="/contact" className={link}>contact page</Link>.</p>

        <h2 className={h2}>9. Children's Privacy</h2>
        <p className={p}>
          TestGenius is a study website and we do not knowingly collect personal information from young children.
          If you believe a child has sent us personal information, please contact us so we can remove it.
        </p>

        <h2 className={h2}>10. Changes to This Policy</h2>
        <p className={p}>
          We may update this Privacy Policy from time to time. Changes will be reflected by updating the
          "Last updated" date at the top of this page.
        </p>

        <h2 className={h2}>11. Contact</h2>
        <p className={p}>
          Questions about this Privacy Policy can be sent to <a href="mailto:support@testgenius.pk" className={link}>support@testgenius.pk</a> or through our <Link prefetch={false} href="/contact" className={link}>contact page</Link>.
        </p>
      </div>
      )}
    </>
  );
}
