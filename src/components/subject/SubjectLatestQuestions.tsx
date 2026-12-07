'use client';

import { useEffect, useRef, useState } from 'react';
import { mcqName } from '../../lib/mcqName';
import Link from 'next/link';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { QuestionListItem } from '../../types';

// "Fresh MCQs this week" for the subject page's right-hand column.
// Laptops: a compact list card. Phones: the list is tucked behind one "More MCQs" button that
// opens a bottom sheet (the list stays in the page HTML, so Google still sees the links).
const diffBadge: Record<string, string> = {
  easy: 'bg-emerald-500 text-white',
  medium: 'bg-amber-500 text-white',
  hard: 'bg-red-500 text-white',
};

function List({ questions }: { questions: QuestionListItem[] }) {
  return (
    <ul className="divide-y divide-gray-100 dark:divide-white/10">
      {questions.map((q) => (
        <li key={q.id}>
          <Link prefetch={false} href={`/subject/${q.subcategorySlug}/practice`} className="group block py-3 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5 min-w-0">
              <span className="text-[11px] bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full font-medium truncate min-w-0">{q.categoryName}</span>
              {q.difficulty && (
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold capitalize flex-shrink-0 ${diffBadge[q.difficulty] || ''}`}>{q.difficulty}</span>
              )}
            </div>
            <p className="text-sm font-semibold text-[#1e3a5f] dark:text-white line-clamp-2 leading-snug group-hover:text-[#7c3aed] transition">{q.question_text}</p>
            <span className="mt-1 inline-flex items-center gap-1 text-xs text-[#7c3aed] font-medium">
              Practice this <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function SubjectLatestQuestions({ questions }: { questions: QuestionListItem[] }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const shown = questions.slice(0, 6);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const onResize = () => { if (window.innerWidth >= 1024) setOpen(false); };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  if (shown.length === 0) return null;
  // The questions are this subject's own, so the heading names the subject (never identical across pages).
  const heading = `More ${mcqName(shown[0].subcategoryName)} MCQs`;

  return (
    <section className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-5 shadow-sm">
      <h2 className="text-sm font-bold text-[#1e3a5f] dark:text-white flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#7c3aed]" /> {heading}
      </h2>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Questions from this subject you can practise now</p>

      {/* Laptops: the list. */}
      <div className="hidden lg:block mt-2"><List questions={shown} /></div>

      {/* Phones and tablets: one button, list opens in a bottom sheet. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="lg:hidden mt-3 w-full rounded-xl bg-purple-50 dark:bg-purple-500/10 text-[#7c3aed] dark:text-purple-300 text-sm font-semibold py-2.5 hover:bg-purple-100 dark:hover:bg-purple-500/20 transition"
      >
        View {shown.length} more MCQs
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center lg:hidden" role="dialog" aria-modal="true" aria-label={heading}>
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative w-full max-h-[80vh] overflow-y-auto rounded-t-2xl bg-white dark:bg-[#1e293b] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 mb-1">
              <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white">{heading}</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="p-1.5 -mr-1 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <List questions={shown} />
          </div>
        </div>
      )}
    </section>
  );
}
