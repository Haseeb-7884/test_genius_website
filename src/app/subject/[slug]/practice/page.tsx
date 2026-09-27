import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchSubjectDetailData } from '../../../../lib/data';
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
  return {
    robots: { index: false, follow: true },
    alternates: { canonical: `/subject/${slug}/practice` },
  };
}

export default async function PracticePage({ params }: Props) {
  const { slug } = await params;
  const { subject, stats } = await fetchSubjectDetailData(slug);

  if (!subject || stats.total === 0) notFound();

  return (
    <PracticeSession
      subcategoryId={subject.id}
      subjectName={subject.name}
      backHref={`/subject/${subject.slug}`}
    />
  );
}
