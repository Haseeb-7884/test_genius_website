'use client';

import { useState } from 'react';
import Link from 'next/link';
import { HelpCircle, ArrowRight, Layers } from 'lucide-react';
import { QuestionListItem, CategoryWithChildren } from '../../types';
import { playfair } from '../../lib/fonts';
import Reveal from './Reveal';

// Solid-color pills (not tinted-background) — matches the Figma design,
// which uses filled Easy/Medium/Hard badges rather than the softer
// light-background treatment used elsewhere on the site.
const diffBadge: Record<string, string> = {
  easy: 'bg-emerald-500 text-white',
  medium: 'bg-amber-500 text-white',
  hard: 'bg-red-500 text-white',
};

type Layout = 'grid' | 'list' | 'filtered';
type DifficultyFilter = 'all' | 'easy' | 'medium' | 'hard';

const layoutOptions: { id: Layout; label: string }[] = [
  { id: 'grid', label: 'A — Grid' },
  { id: 'list', label: 'B — List' },
  { id: 'filtered', label: 'C — Filtered' },
];

// Same purpose as LatestArticles/LatestJobs — a live, real preview of the
// platform's actual content (not a generic marketing claim), refreshed
// automatically every 5 minutes via the homepage's revalidate window. No
// options/correct-answer shown here on purpose: this is a preview card,
// not an interactive quiz — clicking through to the subject page is the
// call to action. Client component (not just the Reveal wrapper) because
// the layout toggle and difficulty filter below are real, visitor-facing
// interactivity, not just a scroll animation.
// When there's no "fresh this week" content yet (a brand-new site, or a
// quiet upload week), falling back to an empty "check back soon" state is a
// dead end for a new visitor — there's nothing to actually click. Showing
// the real category list instead gives them somewhere to go right now, and
// since data.categoryTree is already being fetched for the Categories
// section above this one, this costs nothing extra.
// Same count as the normal 6-card question preview this replaces (3-column
// grid × 2 rows) — not meant to be a full category directory inline (that's
// what /categories and the "Browse All Categories" button below are for).
const FALLBACK_CATEGORY_COUNT = 6;

function CategoryFallback({ categoryTree }: { categoryTree: CategoryWithChildren[] }) {
  const parents = categoryTree.filter((c) => c.children.length > 0).slice(0, FALLBACK_CATEGORY_COUNT);

  if (parents.length === 0) {
    // Genuinely nothing in the system yet (first deploy, empty database) —
    // this is the only case where there's truly nothing to link to.
    return (
      <div className="text-center py-12">
        <HelpCircle className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
        <p className="text-gray-500 dark:text-gray-400 text-lg">No questions yet. Check back soon!</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-center text-gray-500 dark:text-gray-400 mb-6">
        No new questions added this week yet — but here&apos;s everything already available to practice.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {parents.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            className="group bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5 hover:shadow-xl hover:shadow-purple-900/5 transition-all hover:-translate-y-1 flex flex-col items-center text-center gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] flex items-center justify-center flex-shrink-0">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-sm text-[#1e3a5f] dark:text-white group-hover:text-[#7c3aed] transition line-clamp-2">{cat.name}</span>
            <span className="text-xs text-gray-400">{cat.children.length} subject{cat.children.length === 1 ? '' : 's'}</span>
          </Link>
        ))}
      </div>
      <div className="text-center mt-10">
        <Link href="/categories" className="inline-block px-7 py-3 bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white rounded-full hover:scale-[1.03] active:scale-[0.98] transition-all font-semibold shadow-lg shadow-purple-300/50 dark:shadow-purple-900/30">
          Browse All Categories →
        </Link>
      </div>
    </div>
  );
}

export default function LatestMCQs({ questions, categoryTree }: { questions: QuestionListItem[]; categoryTree: CategoryWithChildren[] }) {
  const [layout, setLayout] = useState<Layout>('grid');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');

  const visibleQuestions = layout === 'filtered' && difficulty !== 'all'
    ? questions.filter((q) => q.difficulty === difficulty)
    : questions;

  return (
    <section id="latest-mcqs" className="py-16 px-4 bg-white dark:bg-[#0a0f1e]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">Latest Questions Added</span>
            <h2 className={`${playfair.className} text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white`}>Fresh MCQs this week</h2>
          </div>

          {questions.length > 0 && (
            <div className="flex flex-col items-end gap-1.5">
              <span className="text-xs font-semibold text-[#7c3aed] tracking-wide">LAYOUT:</span>
              <div className="inline-flex bg-gray-100 dark:bg-[#1e293b] rounded-full p-1">
                {layoutOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setLayout(opt.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      layout === opt.id
                        ? 'bg-[#1e3a5f] text-white'
                        : 'text-gray-600 dark:text-gray-300 hover:text-[#1e3a5f] dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Reveal>

        <p className="text-gray-600 dark:text-gray-400 -mt-4 mb-8">A live look at what&apos;s newest in our growing MCQ library</p>

        {questions.length === 0 ? (
          <CategoryFallback categoryTree={categoryTree} />
        ) : (
          <>
            {layout === 'filtered' && (
              <div className="flex items-center gap-2 mb-6">
                {(['all', 'easy', 'medium', 'hard'] as DifficultyFilter[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
                      difficulty === d
                        ? 'bg-[#1e3a5f] text-white'
                        : 'bg-white dark:bg-[#1e293b] text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-[#7c3aed]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}

            {/* A — Grid: card-per-question, 3-up on desktop */}
            {layout === 'grid' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {questions.map((q, i) => (
                  <Link key={q.id} href={`/subject/${q.subcategorySlug}`}
                    className="animate-fade-up group bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5 hover:shadow-xl hover:shadow-purple-900/5 transition-all hover:-translate-y-1.5 block min-w-0"
                    style={{ animationDelay: `${i * 80}ms` }}>
                    <div className="flex items-center justify-between gap-2 mb-3 min-w-0">
                      {/* Category, not subcategory — this section now picks
                          one card per top-level CATEGORY (see
                          fetchHomePageData), so the category badge is what
                          actually shows the real variety here. */}
                      <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2.5 py-0.5 rounded-full font-medium truncate min-w-0">{q.categoryName}</span>
                      {q.difficulty && (
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold capitalize flex-shrink-0 ${diffBadge[q.difficulty] || ''}`}>{q.difficulty}</span>
                      )}
                    </div>
                    <p className="font-semibold text-[#1e3a5f] dark:text-white mb-3 line-clamp-3 leading-snug group-hover:text-[#7c3aed] transition">{q.question_text}</p>
                    <span className="flex items-center gap-1 text-sm text-[#7c3aed] font-medium group-hover:gap-1.5 transition-all">
                      Practice this <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            )}

            {/* B — List: one row per question, numbered */}
            {layout === 'list' && (
              <div className="space-y-3">
                {questions.map((q, i) => (
                  <div key={q.id} className="animate-fade-up flex items-center gap-4 bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 p-4" style={{ animationDelay: `${i * 60}ms` }}>
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full font-medium">{q.categoryName}</span>
                        {q.difficulty && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${diffBadge[q.difficulty] || ''}`}>{q.difficulty}</span>
                        )}
                      </div>
                      <p className="text-sm text-[#1e3a5f] dark:text-white truncate">{q.question_text}</p>
                    </div>
                    <Link href={`/subject/${q.subcategorySlug}`}
                      className="flex-shrink-0 px-4 py-1.5 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium hover:bg-purple-200 dark:hover:bg-purple-900/60 transition">
                      Practice →
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {/* C — Filtered: difficulty tabs above a 2-up grid, with a
                blurred-option preview that hints at the format (4 options)
                without ever showing real option text — this is still just
                a marketing preview card, not the actual quiz. */}
            {layout === 'filtered' && (
              visibleQuestions.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">No {difficulty} questions in this preview right now.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {visibleQuestions.map((q, i) => (
                    <Link key={q.id} href={`/subject/${q.subcategorySlug}`}
                      className="animate-fade-up group bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5 hover:shadow-xl hover:shadow-purple-900/5 transition-all block min-w-0"
                      style={{ animationDelay: `${i * 60}ms` }}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2.5 py-0.5 rounded-full font-medium">{q.categoryName}</span>
                        {q.difficulty && (
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold capitalize ${diffBadge[q.difficulty] || ''}`}>{q.difficulty}</span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-[#1e3a5f] dark:text-white mb-3 leading-snug">{q.question_text}</p>
                      <div className="space-y-1.5 mb-3">
                        {['A', 'B', 'C', 'D'].map((letter) => (
                          <div key={letter} className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-gray-400 w-3 flex-shrink-0">{letter}</span>
                            <span className="h-2.5 flex-1 rounded-full bg-gray-100 dark:bg-gray-700" />
                          </div>
                        ))}
                      </div>
                      <span className="flex items-center gap-1 text-sm text-[#7c3aed] font-medium group-hover:gap-1.5 transition-all">
                        Practice this <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              )
            )}

            <div className="text-center mt-10">
              <Link href="/categories" className="inline-block px-7 py-3 bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white rounded-full hover:scale-[1.03] active:scale-[0.98] transition-all font-semibold shadow-lg shadow-purple-300/50 dark:shadow-purple-900/30">
                Browse All MCQs →
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
