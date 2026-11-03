import type { Metadata } from 'next';
import Link from 'next/link';
import { ldJson, breadcrumbLd, SITE_URL } from '../../lib/structuredData';

export const metadata: Metadata = {
  title: 'About TestGenius',
  description: 'TestGenius is a free Pakistani platform for MCQ practice, exam-preparation articles and job listings, curated by our editorial team.',
  alternates: { canonical: '/about' },
  openGraph: { title: 'About TestGenius', url: '/about', type: 'website' },
};

const h2 = 'text-xl font-bold text-[#1e3a5f] dark:text-white mt-8 mb-3';
const p = 'text-gray-600 dark:text-gray-300 leading-relaxed mb-4';
const link = 'text-[#7c3aed] hover:underline font-medium';

export default function AboutPage() {
  const ld = [
    { '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About TestGenius', url: `${SITE_URL}/about` },
    breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <div className="bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-14 px-4 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">About TestGenius</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Free MCQ practice, exam articles and job listings for learners in Pakistan.</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h2 className={h2}>What we do</h2>
        <p className={p}>
          TestGenius helps students and job seekers in Pakistan prepare for competitive exams. We publish
          subject-wise multiple-choice questions for practice, preparation articles, and verified job
          announcements, all free to read.
        </p>
        <h2 className={h2}>Who writes the content</h2>
        <p className={p}>
          Every MCQ, article and job listing is prepared and reviewed by the TestGenius editorial team before
          publication. Job listings link to the original announcement where available; please confirm details
          with the employer before applying.
        </p>
        <h2 className={h2}>Our standards</h2>
        <p className={p}>
          We aim for accurate, clearly sourced content. If you spot a mistake, tell us through the{' '}
          <Link href="/contact" className={link}>contact page</Link> and we will review and correct it.
        </p>
        <h2 className={h2}>Explore</h2>
        <p className={p}>
          Start with <Link href="/categories" className={link}>MCQ categories</Link>, read the{' '}
          <Link href="/blog" className={link}>latest articles</Link>, or browse <Link href="/jobs" className={link}>current jobs</Link>.
          See also our <Link href="/privacy" className={link}>Privacy Policy</Link> and <Link href="/disclaimer" className={link}>Disclaimer</Link>.
        </p>
      </div>
    </>
  );
}
