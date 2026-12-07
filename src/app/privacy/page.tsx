import { getSiteSettings } from '../../lib/siteSettings';
import { sanitizeHtml } from '../../lib/sanitizeHtml';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Shield } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How TestGenius collects, uses, and protects your personal information, including account data, usage data, and cookies.',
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
          <p className="text-gray-500 dark:text-gray-400 text-sm">Last updated: {custom && st.legal_privacy_updated ? fmtDate(st.legal_privacy_updated) : 'November 6, 2026'}</p>
        </div>
      </div>

      {custom ? (
        <div className="max-w-7xl mx-auto px-4 py-12 tg-legal" dangerouslySetInnerHTML={{ __html: sanitizeHtml(custom) }} />
      ) : (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <p className={p}>
          This Privacy Policy explains what information TestGenius collects, how we use it, and the choices you
          have regarding your data.
        </p>

        <h2 className={h2}>1. Information We Collect</h2>
        <p className={p}><strong>Account information</strong> — when you register, we collect your name, email address, and a
        securely hashed password (or, if you sign in with Google, the basic profile information Google provides).</p>
        <p className={p}><strong>Usage information</strong> — quiz attempts, scores, certificates earned, and content you submit
        (if you hold a content-contributor or support role).</p>
        <p className={p}><strong>Support &amp; feedback</strong> — any tickets, messages, or feedback you submit through the
        platform, including the content of those messages.</p>
        <p className={p}><strong>Technical information</strong> — standard technical data such as browser type and general usage
        patterns, used to keep the platform working correctly and securely.</p>

        <h2 className={h2}>2. How We Use Your Information</h2>
        <ul className={ul}>
          <li>To create and manage your account</li>
          <li>To track your quiz progress, scores, and issue certificates</li>
          <li>To respond to support tickets and feedback</li>
          <li>To send account-related notifications (e.g. new replies, certificates earned, announcements)</li>
          <li>To maintain the security and proper functioning of the platform</li>
        </ul>
        <p className={p}>We do not sell your personal information to third parties.</p>

        <h2 className={h2}>3. Third-Party Services</h2>
        <p className={p}>
          TestGenius uses trusted third-party services to operate the platform, including a database and
          authentication provider (Supabase) for securely storing account and usage data, and Google Sign-In as an
          optional login method. If you choose to sign in with Google, TestGenius receives only the basic profile
          information Google shares as part of that sign-in — we do not have access to your Google password or
          other Google account data.
        </p>

        <h2 className={h2}>4. Cookies</h2>
        <p className={p}>
          TestGenius uses cookies to keep you signed in and to remember basic preferences such as light or dark
          mode. You can control or disable cookies through your browser settings, though doing so may affect your
          ability to stay logged in.
        </p>

        <h2 className={h2}>5. Data Storage &amp; Security</h2>
        <p className={p}>
          Your data is stored using industry-standard security practices, including encrypted connections and
          access controls that restrict who can view or modify account data. No online platform can guarantee
          absolute security, but we take reasonable steps to protect your information.
        </p>

        <h2 className={h2}>6. Your Rights</h2>
        <p className={p}>You may:</p>
        <ul className={ul}>
          <li>Access and update your profile information at any time from your dashboard</li>
          <li>Request a copy of the personal data we hold about you</li>
          <li>Request that your account and associated data be deleted</li>
        </ul>
        <p className={p}>To make a data request, please reach out via the <Link prefetch={false} href="/" className={link}>homepage</Link>.</p>

        <h2 className={h2}>7. Children's Privacy</h2>
        <p className={p}>
          TestGenius is intended for users capable of independently creating an account. We do not knowingly
          collect personal information from young children. If you believe a child has provided us with personal
          information, please contact us so we can remove it.
        </p>

        <h2 className={h2}>8. Advertising and Cookies (Google AdSense)</h2>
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
          We also use Google Analytics to understand how the site is used. Before you make a cookie choice, and if you
          reject cookies, Google Analytics receives only anonymous, cookie-free measurements (Google Consent Mode); if you
          accept, it also sets cookies to collect anonymous usage statistics.
        </p>

        <h2 className={h2}>9. Newsletter</h2>
        <p className={p}>
          If you subscribe to our newsletter, we use your email address only to send you new jobs, articles and
          updates from TestGenius. Your address is stored with our email service provider (Brevo) and is never
          sold. Every email contains an unsubscribe link, and you can also ask us to remove you at any time via
          our <Link prefetch={false} href="/contact" className={link}>contact page</Link>.
        </p>

        <h2 className={h2}>10. Changes to This Policy</h2>
        <p className={p}>
          We may update this Privacy Policy from time to time. Material changes will be reflected by updating the
          "Last updated" date at the top of this page.
        </p>

        <h2 className={h2}>11. Contact</h2>
        <p className={p}>
          Questions about this Privacy Policy can be sent via our <Link prefetch={false} href="/contact" className={link}>contact page</Link>.
        </p>
      </div>
      )}
    </>
  );
}