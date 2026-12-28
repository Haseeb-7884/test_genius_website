import type { Metadata } from 'next';
import { mcqName } from '../../../../lib/mcqName';
import { notFound } from 'next/navigation';
import { fetchSubjectDetailData, fetchAllCategoriesData, fetchSubjectMcqPreview, fetchGuestPracticeLimit } from '../../../../lib/data';
import PracticeSession from '../../../../components/subject/PracticeSession';

interface Props {
  params: Promise<{ slug: string }>;
}

// Deliberately not indexed — this is an interactive session, not content: the questions load in the
// browser, and the readable version of this topic lives on the subject page. noindex is the zero-risk
// choice: Google can never index these as thin or duplicate pages.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  // Give the practice page its own per-subject title instead of the
  // site-wide default ("TestGenius — Free MCQ Learning Platform for
  // Pakistan") that SEO audits kept flagging as generic. It stays noindex —
  // the title is for the student's tab/history and for clean audit reports,
  // not for search results.
  const { subject } = await fetchSubjectDetailData(slug);
  return {
    ...(subject
      ? {
          title: `${subject.name} Practice Test - Free MCQs with Answers`,
          description: `Practise ${mcqName(subject.name)} MCQs free with instant answers on TestGenius. No signup needed.`,
        }
      : {}),
    robots: { index: false, follow: true },
    alternates: { canonical: `/subject/${slug}/practice` },
  };
}

export default async function PracticePage({ params }: Props) {
  const { slug } = await params;
  const [{ subject, stats }, { categoryTree }] = await Promise.all([
    fetchSubjectDetailData(slug),
    // For the "browse other subjects" sidebar (large screens only — see
    // PracticeSession's layout, modeled on the reference site's
    // main-content + subjects-sidebar structure). Same data the /categories
    // page already fetches; reused here rather than a narrower query since
    // this is one extra parallel call either way.
    fetchAllCategoriesData(),
  ]);

  if (!subject || stats.total === 0) notFound();

  // The first batch is rendered on the server, so the page HTML already contains real questions
  // (no "Loading questions…" for crawlers or slow phones). It reuses the subject page's cached
  // sample — no extra database load — shuffled so it is not in the same order. Later batches still
  // come from /api/guest-practice as before.
  const [preview, limit] = await Promise.all([fetchSubjectMcqPreview(subject.id), fetchGuestPracticeLimit()]);
  const initialQuestions = [...preview]
    .map((q) => ({ q, r: Math.random() }))
    .sort((a, b) => a.r - b.r)
    .map(({ q }) => q)
    .slice(0, Math.max(5, Math.min(50, limit || 20)));

  return (
    <PracticeSession
      subcategoryId={subject.id}
      subjectName={subject.name}
      backHref={`/subject/${subject.slug}`}
      categoryTree={categoryTree}
      initialQuestions={initialQuestions}
    />
  );
}
