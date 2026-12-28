import type { Metadata } from 'next';
import { mcqName } from '../../../../../lib/mcqName';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { fetchSubjectDetailData, fetchSubjectQuestionsPage, SUBJECT_LIST_PAGE_SIZE } from '../../../../../lib/data';
import SubjectMcqPreview from '../../../../../components/subject/SubjectMcqPreview';
import { ldJson, breadcrumbLd } from '../../../../../lib/structuredData';

// Crawlable, paginated list of a subject's questions WITH answers and explanations:
// /subject/[slug]/mcqs (page 1), /subject/[slug]/mcqs/2, ... 50 questions per page, stable order.
export const revalidate = 600;

type Props = { params: Promise<{ slug: string; page?: string[] }> };

function parsePage(seg?: string[]): number | null {
  if (!seg || seg.length === 0) return 1;
  if (seg.length > 1 || !/^\d+$/.test(seg[0])) return null;
  const n = parseInt(seg[0], 10);
  return n >= 1 ? n : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  const n = parsePage(page);
  const { subject } = await fetchSubjectDetailData(slug);
  if (!subject || n === null) return { title: 'Not found', robots: { index: false } };
  const path = n === 1 ? `/subject/${slug}/mcqs` : `/subject/${slug}/mcqs/${n}`;
  const title = `${mcqName(subject.name)} MCQs with Answers${n > 1 ? ` - Page ${n}` : ''} | TestGenius`;
  return {
    // The string already ends with "| TestGenius"; absolute stops the layout adding it a second time.
    title: { absolute: title },
    description: `${subject.name} multiple-choice questions ${n > 1 ? `(page ${n}) ` : ''}with correct answers and explanations. Free practice on TestGenius.`,
    alternates: { canonical: path },
    // Kept out of Google (approved Dec 2026): ~4,000 repetitive list pages that Google itself declined to
    // index. "follow" keeps their links counted; the subject and category pages carry the indexed content.
    robots: { index: false, follow: true },
    openGraph: { title, url: path, type: 'website' },
  };
}

export default async function SubjectMcqListPage({ params }: Props) {
  const { slug, page } = await params;
  const n = parsePage(page);
  if (n === null) notFound();
  if (page && page[0] === '1') permanentRedirect(`/subject/${slug}/mcqs`);

  const { subject, parentCategoryName, parentCategorySlug, stats } = await fetchSubjectDetailData(slug);
  if (!subject || stats.total === 0) notFound();

  const totalPages = Math.max(1, Math.ceil(stats.total / SUBJECT_LIST_PAGE_SIZE));
  if (n > totalPages) notFound();
  const questions = await fetchSubjectQuestionsPage(subject.id, n);
  if (!questions || questions.length === 0) notFound();

  const href = (p: number) => (p === 1 ? `/subject/${slug}/mcqs` : `/subject/${slug}/mcqs/${p}`);
  const start = (n - 1) * SUBJECT_LIST_PAGE_SIZE;
  // Page numbers around the current one (plus first and last) — every link is a real, crawlable URL.
  const nums = Array.from(new Set([1, n - 2, n - 1, n, n + 1, n + 2, totalPages])).filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  const ld = [breadcrumbLd([
    { name: 'Categories', path: '/categories' },
    ...(parentCategorySlug && parentCategoryName ? [{ name: parentCategoryName, path: `/categories/${parentCategorySlug}` }] : []),
    { name: subject.name, path: `/subject/${slug}` },
    { name: 'MCQs with answers', path: href(n) },
  ])];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <nav className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex flex-wrap items-center gap-1.5" aria-label="Breadcrumb">
          <Link prefetch={false} href="/categories" className="hover:text-[#7c3aed]">Categories</Link>
          {parentCategorySlug && parentCategoryName && (<><span>/</span><Link prefetch={false} href={`/categories/${parentCategorySlug}`} className="hover:text-[#7c3aed]">{parentCategoryName}</Link></>)}
          <span>/</span><Link prefetch={false} href={`/subject/${slug}`} className="hover:text-[#7c3aed]">{subject.name}</Link>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#1e3a5f] dark:text-white mb-6">
          {mcqName(subject.name)} MCQs with Answers{n > 1 ? ` - Page ${n}` : ''}
        </h1>

        <SubjectMcqPreview
          subjectName={subject.name}
          subjectSlug={slug}
          questions={questions}
          total={stats.total}
          startIndex={start}
          heading={`Questions ${start + 1}-${start + questions.length} of ${stats.total.toLocaleString()}`}
          intro={`Every ${subject.name} question below is shown with its correct answer${questions.some((q) => q.explanation) ? ' and, where available, an explanation' : ''}. Open an answer to check yourself.`}
          hideCta
        />

        <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pages">
          {n > 1 && <Link prefetch={false} href={href(n - 1)} rel="prev" className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-white/10 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5"><ChevronLeft className="w-4 h-4" /> Previous</Link>}
          {nums.map((p, i) => (
            <span key={p} className="flex items-center gap-2">
              {i > 0 && nums[i - 1] !== p - 1 && <span className="text-gray-400">…</span>}
              <Link prefetch={false} href={href(p)} aria-current={p === n ? 'page' : undefined}
                className={`px-3 py-2 rounded-lg text-sm ${p === n ? 'bg-[#7c3aed] text-white' : 'border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5'}`}>{p}</Link>
            </span>
          ))}
          {n < totalPages && <Link prefetch={false} href={href(n + 1)} rel="next" className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-white/10 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5">Next <ChevronRight className="w-4 h-4" /></Link>}
        </nav>

        <div className="mt-8 text-center">
          <Link prefetch={false} href={`/subject/${slug}/practice`} className="inline-flex items-center gap-1.5 px-6 py-3 bg-[#7c3aed] text-white rounded-xl font-semibold hover:bg-[#6d28d9] transition text-sm">
            Practice all {stats.total.toLocaleString()} {mcqName(subject.name)} MCQs - free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </>
  );
}
