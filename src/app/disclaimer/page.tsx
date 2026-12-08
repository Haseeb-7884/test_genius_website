import { getSiteSettings } from '../../lib/siteSettings';
import { sanitizeHtml } from '../../lib/sanitizeHtml';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description: 'Important disclaimers regarding TestGenius MCQ content, articles, job listings, and external links.',
  alternates: { canonical: '/disclaimer' },
  openGraph: { title: 'Disclaimer | TestGenius', url: '/disclaimer', type: 'website' },
};

const h2 = 'text-xl font-bold text-[#1e3a5f] dark:text-white mt-8 mb-3';
const p = 'text-gray-600 dark:text-gray-300 leading-relaxed mb-4';
const link = 'text-[#7c3aed] hover:underline font-medium';


const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' });

export const revalidate = 86400;

export default async function DisclaimerPage() {
  const st = await getSiteSettings();
  const custom = st.legal_disclaimer_html;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Disclaimer',
    url: 'https://testgenius.pk/disclaimer',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="relative bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-14 px-4 overflow-hidden border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto relative">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-4">
            <AlertTriangle className="w-3.5 h-3.5" /> Legal
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">Disclaimer</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Last updated: {custom && st.legal_disclaimer_updated ? fmtDate(st.legal_disclaimer_updated) : 'December 8, 2026'}</p>
        </div>
      </div>

      {custom ? (
        <div className="max-w-7xl mx-auto px-4 py-12 tg-legal" dangerouslySetInnerHTML={{ __html: sanitizeHtml(custom) }} />
      ) : (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <p className={p}>
          Please read this Disclaimer carefully before using TestGenius. It sets out important limitations on how
          our content and listings should be relied upon.
        </p>

        <h2 className={h2}>1. Educational Content</h2>
        <p className={p}>
          Questions and articles on TestGenius are provided for practice and general educational purposes only.
          While content is reviewed by our team before publication, TestGenius does not guarantee that any question
          reflects the exact content, format, or difficulty of an official examination, or that using the website
          will result in a particular exam outcome. TestGenius should be used as one of several study resources, not
          a sole substitute for official exam preparation materials.
        </p>

        <h2 className={h2}>2. No Certificates or Qualifications</h2>
        <p className={p}>
          TestGenius does not issue certificates, diplomas or any qualification. Practice on the website is for
          your own learning and is not an official assessment or credential recognized by any educational
          institution, employer, or examining body.
        </p>

        <h2 className={h2}>3. Job Listings</h2>
        <p className={p}>
          Job listings on TestGenius are summarised from official announcements and other public sources.
          TestGenius is not the employer for any listed position, does not participate in the hiring process, and
          does not guarantee the accuracy, legitimacy, or current availability of any listing. We encourage users
          to independently verify any job posting and employer before sharing personal information or proceeding
          with an application. TestGenius is not responsible for any outcome, dispute, or loss arising from a job
          listing displayed on the website.
        </p>

        <h2 className={h2}>4. No Professional Advice</h2>
        <p className={p}>
          Content on TestGenius, including blog articles, does not constitute professional, career, legal, or
          financial advice. Always seek guidance from a qualified professional for decisions that depend on such
          advice.
        </p>

        <h2 className={h2}>5. External Links</h2>
        <p className={p}>
          Our platform may contain links to external websites that are not operated by TestGenius. We have no
          control over the content, accuracy, or practices of external sites and are not responsible for them.
          Including a link does not imply endorsement.
        </p>

        <h2 className={h2}>6. "As Is" Basis</h2>
        <p className={p}>
          TestGenius is provided on an "as is" and "as available" basis, without warranties of any kind, either
          express or implied, including but not limited to accuracy, reliability, or uninterrupted availability of
          the service.
        </p>

        <h2 className={h2}>7. Limitation of Liability</h2>
        <p className={p}>
          To the fullest extent permitted by law, TestGenius and its team shall not be liable for any loss or
          damage of any kind arising from reliance on content or listings found on the website.
        </p>

        <h2 className={h2}>8. Changes to This Disclaimer</h2>
        <p className={p}>
          We may update this Disclaimer from time to time. Continued use of the platform after changes are posted
          constitutes acceptance of the revised disclaimer.
        </p>

        <h2 className={h2}>9. Contact</h2>
        <p className={p}>
          Questions about this Disclaimer can be sent to <a href="mailto:support@testgenius.pk" className={link}>support@testgenius.pk</a> or through our <Link prefetch={false} href="/contact" className={link}>contact page</Link>.
        </p>
      </div>
      )}
    </>
  );
}