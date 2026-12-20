import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck } from 'lucide-react';
import { getSiteSettings } from '../../lib/siteSettings';
import { ldJson, breadcrumbLd, SITE_URL } from '../../lib/structuredData';
import LegalLayout, { legalP as p, legalUl as ul, legalLink as link, type LegalSection } from '../../components/legal/LegalLayout';

export const metadata: Metadata = {
  title: 'Editorial Policy: How We Verify MCQs',
  description: 'How TestGenius sources, checks and corrects its MCQs, articles and job listings.',
  alternates: { canonical: '/editorial-policy' },
  openGraph: { title: 'Editorial Policy | TestGenius', url: '/editorial-policy', type: 'website' },
};

export const revalidate = 3600;

const UPDATED = 'December 20, 2026';
const ol = 'list-decimal pl-5 space-y-1.5 mb-3 last:mb-0 text-gray-600 dark:text-gray-300 leading-relaxed marker:text-[#7c3aed] marker:font-semibold';

// Same design as Privacy, Terms and Disclaimer (shared LegalLayout): hero, "On this page" list,
// numbered section cards and a contact card.
const sections: LegalSection[] = [
  {
    id: 'original-content', title: 'Original content, for every type we publish',
    body: (
      <ul className={ul}>
        <li><strong>MCQs.</strong> Every MCQ on TestGenius is written originally by our editorial team for practice, based on each exam&apos;s official syllabus and topics and on standard subject references. Questions are not reproduced from past papers or any copyrighted publication; each question is written and reviewed in our own words, with one verified correct answer and, where useful, an explanation.</li>
        <li><strong>Job listings.</strong> Each listing is summarised in our own words from the official announcement. It adds eligibility explanations, step-by-step application guidance and preparation advice, and it links to the original source wherever one is available.</li>
        <li><strong>Guides and articles.</strong> Preparation guides are written by our team to explain syllabi, test patterns, documents and common mistakes. They are not copied from other websites, newspapers or coaching material.</li>
        <li><strong>Images.</strong> We use images that we create or have the right to use. Names and logos of organisations appear only to identify them and never mean that the organisation endorses or works with TestGenius.</li>
      </ul>
    ),
  },
  {
    id: 'sources', title: 'Sources we rely on',
    body: (
      <>
        <p className={p}>When we write about an exam, a scheme or a job, we use sources in this order:</p>
        <ol className={ol}>
          <li>Official announcements and websites of the employer, public service commission, testing agency, board or university.</li>
          <li>Official syllabi, prospectuses, advertisements and notifications published by those bodies.</li>
          <li>Standard textbooks and reference works, for subject knowledge in MCQs and explanations.</li>
        </ol>
        <p className={p}>We do not publish dates, fees, seat numbers or eligibility rules based only on social media posts or unofficial websites. When an official source does not state a detail, we say so instead of guessing.</p>
      </>
    ),
  },
  {
    id: 'review-process', title: 'Review process',
    body: (
      <p className={p}>Every question is reviewed by the TestGenius editorial team before it is published. We check that the question is clear, has one correct option, and that the answer is verified against standard references. Job listings and guides are checked against the official source for names, dates, eligibility and the application method before they go live, and the date we checked is shown with the source where relevant.</p>
    ),
  },
  {
    id: 'closed-jobs', title: 'Keeping job listings current',
    body: (
      <p className={p}>When a job&apos;s last date passes, its page is not deleted. It stays online, clearly marked &ldquo;Applications Closed&rdquo;, so candidates who already applied can still find the details and preparation advice. If the employer extends a deadline or publishes a correction, we update the listing and its &ldquo;Updated&rdquo; date.</p>
    ),
  },
  {
    id: 'independence', title: 'Independence',
    body: (
      <p className={p}>TestGenius is an independent platform and is not affiliated with FPSC, PPSC, NTS or any government body. We do not take part in any hiring process and never charge candidates. Advertising, if shown on the site, does not influence what we publish. See our <Link prefetch={false} href="/disclaimer" className={link}>Disclaimer</Link> for full details.</p>
    ),
  },
  {
    id: 'corrections', title: 'Corrections',
    body: (
      <p className={p}>If you find a wrong answer or an outdated fact, tell us on the <Link prefetch={false} href="/contact" className={link}>contact page</Link>. We review each report, correct confirmed errors, and update the page. Always verify job details with the employer before applying.</p>
    ),
  },
];

export default async function EditorialPolicyPage() {
  const st = await getSiteSettings();
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Editorial Policy', url: `${SITE_URL}/editorial-policy` },
    breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Editorial Policy', path: '/editorial-policy' }]),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <LegalLayout
        icon={<BadgeCheck className="w-3.5 h-3.5" />}
        title="Editorial Policy: How We Verify MCQs"
        subtitle="Where our content comes from, how it is checked before it goes live, and how we correct it."
        updated={UPDATED}
        intro={<>TestGenius publishes practice MCQs, exam-preparation guides and job listings for candidates in Pakistan. This page explains where our content comes from, how it is checked before it goes live, how we keep it up to date, and how you can ask us to correct it.</>}
        sections={sections}
        whatsapp={st.whatsapp_number}
        contactNote="Found a mistake or have a question about our content?"
      />
    </>
  );
}
