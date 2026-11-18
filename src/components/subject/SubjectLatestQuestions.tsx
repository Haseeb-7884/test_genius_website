import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { QuestionListItem } from '../../types';

// Same card design as the homepage's "Fresh MCQs this week" grid layout
// (see components/home/LatestMCQs.tsx), reused here on the subject page —
// but simpler on purpose: no layout toggle, no difficulty filter, just a
// fixed preview. Up to 8 cards (4-per-row × 2 rows) on large screens; on
// mobile only the first 5 render at all (not just visually hidden further
// down) so a visitor doesn't have to scroll through all 8 stacked
// single-column cards just to reach the rest of the page.
const diffBadge: Record<string, string> = {
  easy: 'bg-emerald-500 text-white',
  medium: 'bg-amber-500 text-white',
  hard: 'bg-red-500 text-white',
};

export default function SubjectLatestQuestions({ questions }: { questions: QuestionListItem[] }) {
  if (questions.length === 0) return null;
  const shown = questions.slice(0, 8);

  return (
    <section>
      <div className="text-center mb-6">
        <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-1">Fresh MCQs this week</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">A live look at what&apos;s newest across TestGenius</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {shown.map((q, i) => (
          <Link prefetch={false}
            key={q.id}
            href={`/subject/${q.subcategorySlug}`}
            className={`group bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 p-4 hover:shadow-lg hover:shadow-purple-900/5 transition-all hover:-translate-y-1 block min-w-0 ${i >= 5 ? 'hidden sm:block' : ''}`}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5 min-w-0">
              <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full font-medium truncate min-w-0">{q.categoryName}</span>
              {q.difficulty && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize flex-shrink-0 ${diffBadge[q.difficulty] || ''}`}>{q.difficulty}</span>
              )}
            </div>
            <p className="text-sm font-semibold text-[#1e3a5f] dark:text-white mb-2.5 line-clamp-3 leading-snug group-hover:text-[#7c3aed] transition">{q.question_text}</p>
            <span className="flex items-center gap-1 text-xs text-[#7c3aed] font-medium group-hover:gap-1.5 transition-all">
              Practice this <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
