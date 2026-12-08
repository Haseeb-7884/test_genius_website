import { getSiteSettings } from '../../lib/siteSettings';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import LegalCustom from '../../components/legal/LegalCustom';
import LegalLayout, { legalP as p, legalUl as ul, legalLink as link, type LegalSection } from '../../components/legal/LegalLayout';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'The terms and conditions for using TestGenius: free MCQ practice, articles, job listings, comments and website rules.',
  alternates: { canonical: '/terms' },
  openGraph: { title: 'Terms & Conditions | TestGenius', url: '/terms', type: 'website' },
};

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' });
const UPDATED = 'December 8, 2026';

export const revalidate = 3600;

const sections: LegalSection[] = [
  {
    id: 'acceptance', title: 'Acceptance of terms',
    body: (
      <p className={p}>
        By browsing or otherwise using TestGenius, you agree to these Terms &amp; Conditions in full. If you do not
        agree, please do not use the website.
      </p>
    ),
  },
  {
    id: 'service', title: 'What TestGenius provides',
    body: (
      <>
        <p className={p}>TestGenius is a free website where you can:</p>
        <ul className={ul}>
          <li>Practise multiple-choice questions (MCQs), organised by category and subject</li>
          <li>Read exam-preparation articles</li>
          <li>Browse job listings</li>
        </ul>
        <p className={p}>Content is prepared by the TestGenius team. No account or payment is needed to use the website.</p>
      </>
    ),
  },
  {
    id: 'comments-messages', title: 'Comments and messages',
    body: (
      <p className={p}>
        You may post comments under MCQs and send us messages through the contact form. You are responsible for what
        you submit and agree to give accurate details. We may hide or delete comments that are abusive, misleading,
        spam or unlawful.
      </p>
    ),
  },
  {
    id: 'acceptable-use', title: 'Acceptable use',
    body: (
      <>
        <p className={p}>You agree not to:</p>
        <ul className={ul}>
          <li>Use the website for any unlawful purpose or in violation of these terms</li>
          <li>Attempt to gain unauthorized access to restricted areas of the website or its systems</li>
          <li>Copy, republish, scrape in bulk, or resell our questions, articles or other material without permission</li>
          <li>Post false, misleading, abusive or spam content in comments or messages</li>
          <li>Interfere with or disrupt the website&apos;s normal operation</li>
        </ul>
      </>
    ),
  },
  {
    id: 'content-ip', title: 'Content and intellectual property',
    body: (
      <>
        <p className={p}>
          All questions, articles and other material created by TestGenius remain the intellectual property of
          TestGenius unless otherwise stated. You may use this content for personal, non-commercial study purposes only.
        </p>
        <p className={p}>
          Our content is reviewed by our team before it is published, but TestGenius does not guarantee the
          completeness or ongoing accuracy of every item. See our <Link prefetch={false} href="/disclaimer" className={link}>Disclaimer</Link> and{' '}
          <Link prefetch={false} href="/editorial-policy" className={link}>Editorial Policy</Link> for more on this.
        </p>
      </>
    ),
  },
  {
    id: 'job-listings', title: 'Job listings',
    body: (
      <p className={p}>
        Job listings on TestGenius are summarised from official announcements and other public sources, and link to
        the original announcement where available. TestGenius is not the employer for any listed position and does
        not take part in hiring. Details can change, so always confirm them with the employer before applying. See
        our <Link prefetch={false} href="/disclaimer" className={link}>Disclaimer</Link> for full details.
      </p>
    ),
  },
  {
    id: 'ads-links', title: 'Advertising and external links',
    body: (
      <p className={p}>
        The website may show advertisements and links to other websites. We do not control or endorse third-party
        sites or advertisers and are not responsible for their content or practices. See our{' '}
        <Link prefetch={false} href="/privacy" className={link}>Privacy Policy</Link> for how advertising cookies work.
      </p>
    ),
  },
  {
    id: 'suspension', title: 'Suspension',
    body: (
      <p className={p}>
        We reserve the right to block access to TestGenius, without notice, for conduct that violates these terms or
        is otherwise harmful to the website or other users.
      </p>
    ),
  },
  {
    id: 'liability', title: 'Limitation of liability',
    body: (
      <p className={p}>
        TestGenius is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. To the fullest extent
        permitted by law, we are not liable for any indirect, incidental, or consequential damages arising from your
        use of the website.
      </p>
    ),
  },
  {
    id: 'changes', title: 'Changes to these terms',
    body: (
      <p className={p}>
        We may update these Terms &amp; Conditions from time to time. Continued use of the website after changes are
        posted means you accept the revised terms. The &ldquo;Last updated&rdquo; date above shows the latest version.
      </p>
    ),
  },
];

export default async function TermsPage() {
  const st = await getSiteSettings();
  const custom = st.legal_terms_html;
  const jsonLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Terms & Conditions', url: 'https://testgenius.pk/terms' };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {custom ? (
        <LegalCustom html={custom} icon={<FileText className="w-3.5 h-3.5" />} title="Terms & Conditions" subtitle="The simple rules for using TestGenius, written in plain language." updated={st.legal_terms_updated ? fmtDate(st.legal_terms_updated) : UPDATED} defaultIntro={<>By using our website you agree to the terms below. Please read them before you use the site.</>} whatsapp={st.whatsapp_number} />
      ) : (
        <LegalLayout
          icon={<FileText className="w-3.5 h-3.5" />}
          title="Terms & Conditions"
          subtitle="The simple rules for using TestGenius, written in plain language."
          updated={UPDATED}
          intro={<>Welcome to TestGenius. By using our website you agree to the terms below. They are short and written in plain language, so please read them before you use the site.</>}
          sections={sections}
          whatsapp={st.whatsapp_number}
          contactNote="Ask us anything about these terms."
        />
      )}
    </>
  );
}
