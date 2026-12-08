import { getSiteSettings } from '../../lib/siteSettings';
import { sanitizeHtml } from '../../lib/sanitizeHtml';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import LegalLayout, { LegalHero, legalP as p, legalLink as link, type LegalSection } from '../../components/legal/LegalLayout';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description: 'Important disclaimers regarding TestGenius MCQ content, articles, job listings, and external links.',
  alternates: { canonical: '/disclaimer' },
  openGraph: { title: 'Disclaimer | TestGenius', url: '/disclaimer', type: 'website' },
};

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' });
const UPDATED = 'December 8, 2026';

export const revalidate = 3600;

const sections: LegalSection[] = [
  {
    id: 'educational-content', title: 'Educational content',
    body: (
      <p className={p}>
        Questions and articles on TestGenius are provided for practice and general educational purposes only. While
        content is reviewed by our team before publication, TestGenius does not guarantee that any question reflects
        the exact content, format, or difficulty of an official examination, or that using the website will result
        in a particular exam outcome. Use TestGenius as one of several study resources, not as a substitute for
        official exam preparation materials.
      </p>
    ),
  },
  {
    id: 'no-certificates', title: 'No certificates or qualifications',
    body: (
      <p className={p}>
        TestGenius does not issue certificates, diplomas or any qualification. Practice on the website is for your
        own learning and is not an official assessment or a credential recognized by any educational institution,
        employer, or examining body.
      </p>
    ),
  },
  {
    id: 'job-listings', title: 'Job listings',
    body: (
      <>
        <p className={p}>
          Job listings on TestGenius are summarised from official announcements and other public sources. TestGenius
          is not the employer for any listed position, does not take part in the hiring process, and does not
          guarantee the accuracy, legitimacy, or current availability of any listing.
        </p>
        <p className={p}>
          Details such as the last date, eligibility and number of posts can change. Please verify any job posting
          and employer before sharing personal information, paying any fee, or applying. TestGenius is not
          responsible for any outcome, dispute, or loss arising from a job listing shown on the website.
        </p>
      </>
    ),
  },
  {
    id: 'no-professional-advice', title: 'No professional advice',
    body: (
      <p className={p}>
        Content on TestGenius, including articles, does not constitute professional, career, legal, or financial
        advice. Please seek guidance from a qualified professional for decisions that depend on such advice.
      </p>
    ),
  },
  {
    id: 'external-links', title: 'External links and advertising',
    body: (
      <p className={p}>
        The website may contain links to external websites and advertisements that are not operated by TestGenius.
        We have no control over their content, accuracy, or practices and are not responsible for them. Including a
        link or an advertisement does not imply endorsement. See our <Link prefetch={false} href="/privacy" className={link}>Privacy Policy</Link> for how advertising cookies work.
      </p>
    ),
  },
  {
    id: 'as-is', title: '"As is" basis',
    body: (
      <p className={p}>
        TestGenius is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis, without warranties of any
        kind, either express or implied, including but not limited to accuracy, reliability, or uninterrupted
        availability of the service.
      </p>
    ),
  },
  {
    id: 'liability', title: 'Limitation of liability',
    body: (
      <p className={p}>
        To the fullest extent permitted by law, TestGenius and its team shall not be liable for any loss or damage of
        any kind arising from reliance on content or listings found on the website.
      </p>
    ),
  },
  {
    id: 'changes', title: 'Changes to this disclaimer',
    body: (
      <p className={p}>
        We may update this Disclaimer from time to time. Continued use of the website after changes are posted means
        you accept the revised disclaimer. The &ldquo;Last updated&rdquo; date above shows the latest version.
      </p>
    ),
  },
];

export default async function DisclaimerPage() {
  const st = await getSiteSettings();
  const custom = st.legal_disclaimer_html;
  const jsonLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Disclaimer', url: 'https://testgenius.pk/disclaimer' };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {custom ? (
        <>
          <LegalHero icon={<AlertTriangle className="w-3.5 h-3.5" />} title="Disclaimer" subtitle="What our MCQs, articles and job listings are, and what they are not." updated={st.legal_disclaimer_updated ? fmtDate(st.legal_disclaimer_updated) : UPDATED} />
          <div className="max-w-7xl mx-auto px-4 py-12 tg-legal" dangerouslySetInnerHTML={{ __html: sanitizeHtml(custom) }} />
        </>
      ) : (
        <LegalLayout
          icon={<AlertTriangle className="w-3.5 h-3.5" />}
          title="Disclaimer"
          subtitle="What our MCQs, articles and job listings are, and what they are not."
          updated={UPDATED}
          intro={<>Please read this Disclaimer before using TestGenius. It explains what our MCQs, articles and job listings are, and what they are not.</>}
          sections={sections}
          whatsapp={st.whatsapp_number}
          contactNote="Spotted something wrong in a listing or an article? Tell us."
        />
      )}
    </>
  );
}
