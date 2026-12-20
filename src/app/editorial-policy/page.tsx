import type { Metadata } from 'next';
import Link from 'next/link';
import { ldJson, breadcrumbLd, SITE_URL } from '../../lib/structuredData';

export const metadata: Metadata = {
  title: 'Editorial Policy: How We Verify MCQs',
  description: 'How TestGenius sources, checks and corrects its MCQs, articles and job listings.',
  alternates: { canonical: '/editorial-policy' },
  openGraph: { title: 'Editorial Policy | TestGenius', url: '/editorial-policy', type: 'website' },
};

const h2 = 'text-xl font-bold text-[#1e3a5f] dark:text-white mt-8 mb-3';
const p = 'text-gray-600 dark:text-gray-300 leading-relaxed mb-4';
const link = 'text-[#7c3aed] hover:underline font-medium';
const ul = 'list-disc pl-5 space-y-3 text-gray-600 dark:text-gray-300 leading-relaxed mb-4';
const ol = 'list-decimal pl-5 space-y-2 text-gray-600 dark:text-gray-300 leading-relaxed mb-4';
const strong = 'text-[#1e3a5f] dark:text-white';

export default function EditorialPolicyPage() {
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Editorial Policy', url: `${SITE_URL}/editorial-policy` },
    breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Editorial Policy', path: '/editorial-policy' }]),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <div className="bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-14 px-4 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">Editorial Policy: How We Verify MCQs</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Last updated: December 20, 2026</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <p className={p}>
          TestGenius publishes practice MCQs, exam-preparation guides and job listings for candidates in Pakistan.
          This page explains where our content comes from, how it is checked before it goes live, how we keep it up
          to date, and how you can ask us to correct it.
        </p>

        <h2 className={h2}>Original content, for every type we publish</h2>
        <ul className={ul}>
          <li><strong className={strong}>MCQs.</strong> Every MCQ on TestGenius is written originally by our editorial team for practice, based on each exam&apos;s official syllabus and topics and on standard subject references. Questions are not reproduced from past papers or any copyrighted publication; each question is written and reviewed in our own words, with one verified correct answer and, where useful, an explanation.</li>
          <li><strong className={strong}>Job listings.</strong> Each listing is summarised in our own words from the official announcement. It adds eligibility explanations, step-by-step application guidance and preparation advice, and it links to the original source wherever one is available.</li>
          <li><strong className={strong}>Guides and articles.</strong> Preparation guides are written by our team to explain syllabi, test patterns, documents and common mistakes. They are not copied from other websites, newspapers or coaching material.</li>
          <li><strong className={strong}>Images.</strong> We use images that we create or have the right to use. Names and logos of organisations appear only to identify them and never mean that the organisation endorses or works with TestGenius.</li>
        </ul>

        <h2 className={h2}>Sources we rely on</h2>
        <p className={p}>When we write about an exam, a scheme or a job, we use sources in this order:</p>
        <ol className={ol}>
          <li>Official announcements and websites of the employer, public service commission, testing agency, board or university.</li>
          <li>Official syllabi, prospectuses, advertisements and notifications published by those bodies.</li>
          <li>Standard textbooks and reference works, for subject knowledge in MCQs and explanations.</li>
        </ol>
        <p className={p}>
          We do not publish dates, fees, seat numbers or eligibility rules based only on social media posts or
          unofficial websites. When an official source does not state a detail, we say so instead of guessing.
        </p>

        <h2 className={h2}>Review process</h2>
        <p className={p}>
          Every question is reviewed by the TestGenius editorial team before it is published. We check that the
          question is clear, has one correct option, and that the answer is verified against standard references.
          Job listings and guides are checked against the official source for names, dates, eligibility and the
          application method before they go live, and the date we checked is shown with the source where relevant.
        </p>

        <h2 className={h2}>Keeping job listings current</h2>
        <p className={p}>
          When a job&apos;s last date passes, its page is not deleted. It stays online, clearly marked
          &ldquo;Applications Closed&rdquo;, so candidates who already applied can still find the details and
          preparation advice. If the employer extends a deadline or publishes a correction, we update the listing
          and its &ldquo;Updated&rdquo; date.
        </p>

        <h2 className={h2}>Independence</h2>
        <p className={p}>
          TestGenius is an independent platform and is not affiliated with FPSC, PPSC, NTS or any government body.
          We do not take part in any hiring process and never charge candidates. Advertising, if shown on the site,
          does not influence what we publish. See our <Link prefetch={false} href="/disclaimer" className={link}>Disclaimer</Link> for full details.
        </p>

        <h2 className={h2}>Corrections</h2>
        <p className={p}>
          If you find a wrong answer or an outdated fact, tell us on the <Link prefetch={false} href="/contact" className={link}>contact page</Link>.
          We review each report, correct confirmed errors, and update the page. Always verify job details with the
          employer before applying.
        </p>
      </div>
    </>
  );
}
