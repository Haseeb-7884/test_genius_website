import type { Metadata } from 'next';
import { mcqName } from '../../../../lib/mcqName';
import { notFound } from 'next/navigation';
import { fetchSubjectDetailData, fetchAllCategoriesData } from '../../../../lib/data';
import PracticeSession from '../../../../components/subject/PracticeSession';

interface Props {
  params: Promise<{ slug: string }>;
}

// Deliberately not indexed — this is an interactive session, not content,
// and it makes no sense as a landing page from search (there's nothing
// here without a question batch already loaded client-side). Canonical is
// still set to itself (not left to fall back to the site root) so an SEO
// audit never reads this as "canonicalised away" to another page — noindex
// alone already tells crawlers not to index it; the canonical shouldn't
// send a second, different signal.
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
          title: `${subject.name} Practice Test — Free MCQs with Answers`,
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

  return (
    <PracticeSession
      subcategoryId={subject.id}
      subjectName={subject.name}
      backHref={`/subject/${subject.slug}`}
      categoryTree={categoryTree}
    />
  );
}
