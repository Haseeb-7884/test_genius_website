import Link from 'next/link';
import { HelpCircle, ArrowRight } from 'lucide-react';
import { QuestionListItem } from '../../types';
import Reveal from './Reveal';

const diffBadge: Record<string, string> = {
  easy: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
};

// Same purpose as LatestArticles/LatestJobs — a live, real preview of the
// platform's actual content (not a generic marketing claim), refreshed
// automatically every 5 minutes via the homepage's revalidate window. No
// options/correct-answer shown here on purpose: this is a preview card,
// not an interactive quiz — clicking through to the subject page is the
// call to action.
export default function LatestMCQs({ questions }: { questions: QuestionListItem[] }) {
  return (
    <section id="latest-mcqs" className="py-16 px-4 bg-white dark:bg-[#0a0f1e]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">Fresh Off The Pool</span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">Latest Questions Added</h2>
          <p className="text-gray-600 dark:text-gray-400">A live look at what&apos;s newest in our growing MCQ library</p>
        </Reveal>

        {questions.length === 0 ? (
          <div className="text-center py-12">
            <HelpCircle className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">No questions yet. Check back soon!</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {questions.map((q, i) => (
                <Link key={q.id} href={`/subject/${q.subcategory_id}`}
                  className="animate-fade-up group bg-gray-50 dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5 hover:shadow-xl hover:shadow-purple-900/5 transition-all hover:-translate-y-1.5 block"
                  style={{ animationDelay: `${i * 80}ms` }}>
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <span className="text-xs bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] px-2 py-0.5 rounded-full font-medium">{q.categoryName}</span>
                    {q.difficulty && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${diffBadge[q.difficulty] || ''}`}>{q.difficulty}</span>
                    )}
                  </div>
                  <p className="font-semibold text-[#1e3a5f] dark:text-white mb-3 line-clamp-3 leading-snug group-hover:text-[#7c3aed] transition">{q.question_text}</p>
                  <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <span className="truncate">{q.subcategoryName}</span>
                    <span className="flex items-center gap-1 text-[#7c3aed] font-medium flex-shrink-0 group-hover:gap-1.5 transition-all">
                      Practice this <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/categories" className="inline-block px-6 py-3 border-2 border-[#7c3aed] text-[#7c3aed] rounded-lg hover:bg-[#7c3aed] hover:text-white transition font-medium">
                Explore All Categories →
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
