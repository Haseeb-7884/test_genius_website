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
          <p className="text-gray-500 dark:text-gray-400 text-sm">Last updated: November 17, 2026</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h2 className={h2}>Sources</h2>
        <p className={p}>
          Every MCQ on TestGenius is written originally by our editorial team for practice, based on each
          exam&apos;s official syllabus and topics and on standard subject references. Questions are not reproduced
          from past papers or any copyrighted publication; each question is written and reviewed in our own words,
          with one verified correct answer.
        </p>
        <h2 className={h2}>Review process</h2>
        <p className={p}>
          Every question is reviewed by the TestGenius editorial team before it is published. We check that the
          question is clear, has one correct option, and that the answer is verified against standard references.
        </p>
        <h2 className={h2}>Corrections</h2>
        <p className={p}>
          If you find a wrong answer or an outdated fact, tell us on the <Link prefetch={false} href="/contact" className={link}>contact page</Link>.
          We review each report, correct confirmed errors, and update the page.
        </p>
        <h2 className={h2}>Job listings</h2>
        <p className={p}>
          Job listings are summarised from the official announcement. Always verify details with the employer
          before applying. Every listing is written in our own words and adds eligibility explanations and preparation guidance for candidates. See our <Link prefetch={false} href="/disclaimer" className={link}>Disclaimer</Link>.
        </p>
      </div>
    </>
  );
}
