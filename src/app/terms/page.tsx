import { getSiteSettings } from '../../lib/siteSettings';
import { sanitizeHtml } from '../../lib/sanitizeHtml';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'The terms and conditions governing your use of TestGenius — accounts, content, MCQs, job listings, and platform rules.',
  alternates: { canonical: '/terms' },
  openGraph: { title: 'Terms & Conditions | TestGenius', url: '/terms', type: 'website' },
};

// Explicit per-element styling instead of Tailwind's `prose` typography
// classes — those require the @tailwindcss/typography plugin, which isn't
// installed in this project, so `prose` classes were silently doing
// nothing. This approach has zero plugin dependency.
const h2 = 'text-xl font-bold text-[#1e3a5f] dark:text-white mt-8 mb-3';
const p = 'text-gray-600 dark:text-gray-300 leading-relaxed mb-4';
const ul = 'list-disc pl-6 space-y-2 mb-4 text-gray-600 dark:text-gray-300';
const link = 'text-[#7c3aed] hover:underline font-medium';


const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' });

export const revalidate = 86400;

export default async function TermsPage() {
  const st = await getSiteSettings();
  const custom = st.legal_terms_html;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Terms & Conditions',
    url: 'https://testgenius.pk/terms',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="relative bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-14 px-4 overflow-hidden border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto relative">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-4">
            <FileText className="w-3.5 h-3.5" /> Legal
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">Terms &amp; Conditions</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Last updated: {custom && st.legal_terms_updated ? fmtDate(st.legal_terms_updated) : 'November 26, 2026'}</p>
        </div>
      </div>

      {custom ? (
        <div className="max-w-7xl mx-auto px-4 py-12 tg-legal" dangerouslySetInnerHTML={{ __html: sanitizeHtml(custom) }} />
      ) : (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <p className={p}>
          Welcome to TestGenius. By accessing or using our website and services, you agree to be bound by the
          following terms and conditions. Please read them carefully before using the platform.
        </p>

        <h2 className={h2}>1. Acceptance of Terms</h2>
        <p className={p}>
          By creating an account, browsing content, or otherwise using TestGenius, you agree to these Terms &amp;
          Conditions in full. If you do not agree, please do not use the platform.
        </p>

        <h2 className={h2}>2. Description of Service</h2>
        <p className={p}>
          TestGenius provides an online platform for practicing multiple-choice quizzes, reading educational
          articles, browsing job listings, and earning certificates upon successful completion of quizzes. Content
          is organized into categories and subjects, and is contributed by our administrative team and approved
          content contributors.
        </p>

        <h2 className={h2}>3. User Accounts</h2>
        <p className={p}>
          To access quiz-taking, certificates, and other member features, you must register for an account using
          either an email address and password, or a supported third-party sign-in method. You are responsible for
          maintaining the confidentiality of your account credentials and for all activity that occurs under your
          account.
        </p>
        <p className={p}>
          You agree to provide accurate information when registering and to keep it up to date. We reserve the
          right to suspend or terminate accounts that violate these terms or that we reasonably believe are being
          used fraudulently.
        </p>

        <h2 className={h2}>4. Acceptable Use</h2>
        <p className={p}>You agree not to:</p>
        <ul className={ul}>
          <li>Use the platform for any unlawful purpose or in violation of these terms</li>
          <li>Attempt to gain unauthorized access to other accounts or restricted areas of the platform</li>
          <li>Copy, redistribute, or resell quiz content, certificates, or other platform material without permission</li>
          <li>Submit false, misleading, or plagiarized content if you hold a content-contributor role</li>
          <li>Interfere with or disrupt the platform's normal operation</li>
        </ul>

        <h2 className={h2}>5. Content and Intellectual Property</h2>
        <p className={p}>
          All quizzes, articles, and platform materials created by TestGenius or its content contributors remain
          the intellectual property of TestGenius unless otherwise stated. You may use this content for personal,
          non-commercial study purposes only.
        </p>
        <p className={p}>
          Content submitted by approved contributors is reviewed before publication, but TestGenius does not
          guarantee the completeness or ongoing accuracy of every item. See our <Link prefetch={false} href="/disclaimer" className={link}>Disclaimer</Link> for
          more on this.
        </p>

        <h2 className={h2}>6. Certificates</h2>
        <p className={p}>
          Certificates issued upon passing a quiz reflect performance on that specific quiz at the time it was
          taken. They are not a substitute for, and do not guarantee, any official qualification, accreditation, or
          exam outcome.
        </p>

        <h2 className={h2}>7. Job Listings</h2>
        <p className={p}>
          Job listings displayed on TestGenius are submitted by third parties or aggregated from external sources.
          TestGenius is not the employer for any listed position and does not vet, endorse, or guarantee the
          accuracy of any listing. Please see our <Link prefetch={false} href="/disclaimer" className={link}>Disclaimer</Link> for full details.
        </p>

        <h2 className={h2}>8. Termination</h2>
        <p className={p}>
          We reserve the right to suspend or terminate your access to TestGenius, without notice, for conduct that
          violates these terms or is otherwise harmful to the platform or other users.
        </p>

        <h2 className={h2}>9. Limitation of Liability</h2>
        <p className={p}>
          TestGenius is provided on an "as is" and "as available" basis. To the fullest extent permitted by law, we
          are not liable for any indirect, incidental, or consequential damages arising from your use of the
          platform.
        </p>

        <h2 className={h2}>10. Changes to These Terms</h2>
        <p className={p}>
          We may update these Terms &amp; Conditions from time to time. Continued use of the platform after changes
          are posted constitutes acceptance of the revised terms.
        </p>

        <h2 className={h2}>11. Contact</h2>
        <p className={p}>
          Questions about these terms can be sent to <a href="mailto:support@testgenius.pk" className={link}>support@testgenius.pk</a> or through our <Link prefetch={false} href="/contact" className={link}>contact page</Link>.
        </p>
      </div>
      )}
    </>
  );
}