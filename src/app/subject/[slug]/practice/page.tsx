import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchSubjectDetailData } from '../../../../lib/data';
import PracticeSession from '../../../../components/subject/PracticeSession';

interface Props {
  params: Promise<{ slug: string }>;
}

// Deliberately not indexed — this is an interactive session, not content,
// and it makes no sense as a landing page from search (there's nothing
// here without a question batch already loaded client-side).
export const metadata: Metadata = { robots: { index: false, follow: true } };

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
