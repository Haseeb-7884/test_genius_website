import Link from 'next/link';
import { mcqName } from '../../lib/mcqName';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { PublicMcq } from '../../types';

// ── Crawlable MCQ preview (server component — no client JS) ─────────────────
// Renders a fixed sample of this subject's real MCQs, with all options, the
// correct answer and the explanation, directly in the page HTML. This is the
// content search engines index (exact-question searches are the long-tail
// rankings this site was missing), and it doubles as a genuine preview for
// students: they can read real questions before starting a practice session.
// The answer sits inside a <details> element — collapsed for the reader, but
// fully present in the server-rendered HTML for crawlers.

const diffBadge: Record<string, string> = {
  easy: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
};

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function SubjectMcqPreview({
  subjectName,
  subjectSlug,
  questions,
  total,
  startIndex = 0,
  heading,
  intro,
  hideCta = false,
}: {
  subjectName: string;
  subjectSlug: string;
  questions: PublicMcq[];
  total: number;
  startIndex?: number;
  heading?: string;
  intro?: string;
  hideCta?: boolean;
}) {
  if (questions.length === 0) return null;

  return (
    <section aria-label={`${mcqName(subjectName)} MCQs with answers`}>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#1e3a5f] dark:text-white mb-1">
          {heading || `${mcqName(subjectName)} MCQs with Answers`}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {intro || `${questions.length} of ${total.toLocaleString()} ${subjectName} questions, shown with their correct answers — open an answer to check yourself, then practice the full set free.`}
        </p>
      </div>

      <ol className="space-y-4">
        {questions.map((q, i) => {
          const correct = q.options.find((o) => o.is_correct);
          return (
            <li
              key={q.id}
              className="bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 p-4 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] text-xs font-bold flex items-center justify-center">
                  {startIndex + i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#1e3a5f] dark:text-white leading-snug mb-2.5">
                    {q.question_text}
                    {q.difficulty && (
                      <span className={`ml-2 align-middle text-[11px] px-2 py-0.5 rounded-full font-semibold capitalize ${diffBadge[q.difficulty] || ''}`}>
                        {q.difficulty}
                      </span>
                    )}
                  </p>
                  <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 mb-3">
                    {q.options.map((opt, j) => (
                      <li key={opt.id} className="text-sm text-gray-600 dark:text-gray-300">
                        <span className="font-semibold text-gray-400 dark:text-gray-500 mr-1.5">{LETTERS[j] || `${j + 1}.`}</span>
                        {opt.option_text}
                      </li>
                    ))}
                  </ul>
                  <details className="group">
                    <summary className="cursor-pointer text-sm font-medium text-[#7c3aed] list-none inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Show answer
                    </summary>
                    {correct && (
                      <p className="mt-2 text-sm text-gray-700 dark:text-gray-200">
                        <span className="font-semibold">Correct answer:</span> {correct.option_text}
                      </p>
                    )}
                    {q.explanation && (
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 leading-relaxed"><span className="font-semibold text-gray-600 dark:text-gray-300">Explanation:</span> {q.explanation}</p>
                    )}
                  </details>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {!hideCta && <div className="mt-6 text-center">
        <Link prefetch={false}
          href={`/subject/${subjectSlug}/practice`}
          className="inline-flex items-center gap-1.5 px-6 py-3 bg-[#7c3aed] text-white rounded-xl font-semibold hover:bg-[#6d28d9] transition shadow-lg shadow-purple-900/20 text-sm"
        >
          Practice all {total.toLocaleString()} {mcqName(subjectName)} MCQs — free <ArrowRight className="w-4 h-4" />
        </Link>
      </div>}
    </section>
  );
}
