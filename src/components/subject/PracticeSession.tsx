'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, RotateCcw, Award, Loader2, BookOpen, Search, ChevronDown } from 'lucide-react';
import PortalLink from '../layout/PortalLink';
import { PORTAL_LINKS_ENABLED } from '../../lib/siteConfig';
import QuestionCommentsSection from './QuestionCommentsSection';
import AdSlot, { AD_SLOTS } from '../shared/AdSlot';
import { CategoryWithChildren } from '../../types';

// ── Guest (no-login) practice — dedicated full page ─────────────────────────
// Originally an inline widget embedded in the subject page; moved to its own
// route per Usman: most visitors are on mobile, and a standalone page with
// almost nothing else on it (no header nav, no related-content sections
// competing for attention) is simpler to attempt on a phone than a card
// sitting inside a longer page. Fixed at 10 questions, no difficulty
// picker — the RPC's p_difficulty stays unset, so it's a natural mix of
// whatever's in the pool (easy/medium/hard together), not a choice the
// visitor has to make before they can start. Still no account, no timer,
// nothing saved — that part hasn't changed at all.

interface GuestOption {
  id: string;
  option_text: string;
  is_correct: boolean;
}

interface GuestQuestion {
  id: string;
  question_text: string;
  explanation: string | null;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  options: GuestOption[];
}

type Phase = 'loading' | 'active' | 'finished' | 'error';

const diffBadge: Record<string, string> = {
  easy: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
};

// Guest batch size is admin-controlled (5..50) and weighted 50% easy / 30%
// medium / 20% hard — both decided server-side, see /api/guest-practice.

// Bulk-uploaded question text sometimes carries an internal bookkeeping
// prefix/suffix — e.g. "[Medium #287] ... (Variant 287)" — meant for the
// admin upload pipeline, never for a student to see. Strips both so what
// renders is just the real question; "Question X of Y" (in the top bar)
// already tells the student where they are, so no number belongs in the
// question text itself.
function cleanQuestionText(text: string): string {
  return text
    .replace(/^\s*\[[^\]]*\]\s*/, '')
    .replace(/\s*\(variant\s*\d+\)\s*$/i, '')
    .trim();
}

// ── "Browse other subjects" sidebar — large screens only ───────────────────
// Modeled directly on the reference layout Usman shared (PakMCQs.com): main
// content on the left, a categories/subjects sidebar on the right. Sticky +
// its own internal scroll (not a plain long list) so a large category tree
// can't grow taller than the question column and reintroduce the exact
// large-screen page-scroll problem this whole layout pass was fixing.
function SubjectsSidebar({
  categoryTree, subjectName, index, total, score, answered,
}: { categoryTree: CategoryWithChildren[]; subjectName: string; index: number; total: number; score: number; answered: boolean }) {
  const parents = categoryTree.filter((c) => c.children.length > 0);
  const currentParent = parents.find((p) => p.children.some((s) => s.name === subjectName));
  // The category of the subject being practised starts open; the rest are folded.
  const [openIds, setOpenIds] = useState<string[]>(() => [(currentParent || parents[0])?.id].filter(Boolean) as string[]);
  const [query, setQuery] = useState('');
  if (parents.length === 0) return null;

  const q = query.trim().toLowerCase();
  const done = index + (answered ? 1 : 0);
  const toggle = (id: string) => setOpenIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const groups = parents
    .map((cat) => ({ cat, subs: q ? cat.children.filter((s) => s.name.toLowerCase().includes(q)) : cat.children }))
    .filter((g) => g.subs.length > 0);

  return (
    // Laptops only. The box keeps a fixed, moderate height: the grid stretches the question column to
    // match it, so a very tall cap here would make the left column artificially tall too.
    <aside className="hidden lg:flex lg:flex-col lg:gap-4 lg:sticky lg:top-20 lg:h-full lg:max-h-[52rem] relative z-10">
      {/* Session progress */}
      <div className="rounded-2xl bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] p-4 text-white shadow-md shadow-purple-900/20 flex-shrink-0">
        <div className="flex items-center justify-between text-xs font-semibold text-white/80">
          <span>Your progress</span>
          <span>{done} / {total}</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-white/20 overflow-hidden">
          <div className="h-full rounded-full bg-white transition-all duration-300" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        </div>
        <p className="mt-2.5 text-sm">
          Score <span className="font-bold text-lg">{score}</span>
          <span className="text-white/70"> correct so far</span>
        </p>
      </div>

      {/* Ad 3: a 300×250 box under the progress card, only on screens 1280 px and wider (the sidebar is
          narrower than 300 px below that, and an ad must never be cropped). Phones have no sidebar. */}
      <AdSlot slot={AD_SLOTS.practiceSidebar} minHeight={250} fixed={{ width: 300, height: 250 }} minViewport={1280} className="flex-shrink-0" />

      {/* Browse subjects */}
      <div className="flex-1 min-h-0 flex flex-col bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="p-4 pb-3 border-b border-gray-100 dark:border-gray-800 flex-shrink-0">
          <h3 className="text-sm font-bold text-[#1e3a5f] dark:text-white mb-2.5 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#7c3aed]" /> Browse subjects
          </h3>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a subject…"
              aria-label="Find a subject"
              className="w-full pl-8 pr-3 py-2 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/40"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2" data-lenis-prevent style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(124,58,237,0.35) transparent' }}>
          {groups.length === 0 && <p className="px-3 py-6 text-center text-sm text-gray-400">No subject found.</p>}
          {groups.map(({ cat, subs }) => {
            const open = !!q || openIds.includes(cat.id);
            return (
              <div key={cat.id} className="mb-1">
                <button
                  type="button"
                  onClick={() => toggle(cat.id)}
                  aria-expanded={open}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left hover:bg-purple-50 dark:hover:bg-purple-500/10 transition"
                >
                  <span className="text-xs font-bold uppercase tracking-wide text-[#7c3aed] truncate">{cat.name}</span>
                  <span className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="text-[11px] font-semibold text-gray-400 bg-gray-100 dark:bg-white/10 rounded-full px-1.5">{subs.length}</span>
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {open && (
                  <ul className="mt-0.5 mb-1.5 ml-3 pl-2 border-l border-purple-100 dark:border-white/10">
                    {subs.map((sub) => {
                      const isCurrent = sub.name === subjectName;
                      return (
                        <li key={sub.id}>
                          <Link
                            prefetch={false}
                            href={`/subject/${sub.slug}`}
                            aria-current={isCurrent ? 'page' : undefined}
                            className={`block text-sm rounded-lg px-3 py-1.5 truncate transition ${
                              isCurrent
                                ? 'bg-purple-100 dark:bg-purple-500/20 text-[#7c3aed] dark:text-purple-200 font-semibold'
                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-[#7c3aed]'
                            }`}
                          >
                            {sub.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

export default function PracticeSession({
  subcategoryId, subjectName, backHref, categoryTree, initialQuestions = [],
}: {
  subcategoryId: string; subjectName: string; backHref: string; categoryTree: CategoryWithChildren[];
  /** First batch rendered on the server, so questions are in the page HTML from the start. */
  initialQuestions?: GuestQuestion[];
}) {
  const hasInitial = initialQuestions.length > 0;
  const [phase, setPhase] = useState<Phase>(hasInitial ? 'active' : 'loading');
  const [questions, setQuestions] = useState<GuestQuestion[]>(hasInitial ? initialQuestions : []);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const current = questions[index];
  const answered = selectedId !== null;

  const loadBatch = async () => {
    setPhase('loading');
    setErrorMsg('');
    try {
      const res = await fetch('/api/guest-practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // No difficulty sent on purpose — the API/RPC default is "any", so
        // this comes back as a natural easy/medium/hard mix.
        // Batch size is decided server-side (admin setting) — not sent.
        body: JSON.stringify({ subcategoryId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not load practice questions.');
        setPhase('error');
        return;
      }
      if (!data.questions || data.questions.length === 0) {
        setErrorMsg('No practice questions are available for this subject yet.');
        setPhase('error');
        return;
      }
      setQuestions(data.questions);
      setIndex(0);
      setScore(0);
      setSelectedId(null);
      setPhase('active');
    } catch {
      setErrorMsg('Could not load practice questions. Check your connection and try again.');
      setPhase('error');
    }
  };

  // Fetch immediately on landing — the whole point of a dedicated page is
  // one tap (from the subject page) to a ready first question, not a
  // second "Start" button to press once you're already here.
  // With a server-rendered first batch there is nothing to fetch until "Practice more".
  useEffect(() => { if (!hasInitial) loadBatch(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const pickOption = (optionId: string, isCorrect: boolean) => {
    if (answered) return;
    setSelectedId(optionId);
    if (isCorrect) setScore((s) => s + 1);
  };

  const next = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedId(null);
    } else {
      setPhase('finished');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a] flex flex-col">
      {/* Minimal top bar — a way back, the progress, and the Next button,
          opposite the question count. Same max-w-7xl + px-4 sm:px-6 lg:px-8
          container as the main site Navbar above it (and the subject-page
          hero) — not a different, edge-to-edge padding of its own — so the
          Next button's right edge lines up exactly under the Navbar's
          Sign In / Register Free buttons on large screens instead of
          sitting slightly off from them. */}
      <div className="sticky top-0 z-10 bg-white dark:bg-[#1e293b] border-b border-gray-100 dark:border-gray-800 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 sm:gap-3">
          <Link prefetch={false} href={backHref} className="p-1.5 -ml-1.5 rounded-lg text-gray-400 hover:text-[#7c3aed] hover:bg-gray-100 dark:hover:bg-white/5 transition flex-shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#1e3a5f] dark:text-white truncate">{subjectName}</p>
            {phase === 'active' && (
              <p className="text-xs text-gray-400">Question {index + 1} of {questions.length}</p>
            )}
          </div>
          {phase === 'active' && current && (
            <button
              onClick={next}
              disabled={!answered}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-5 sm:py-2.5 bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white rounded-full font-semibold text-xs sm:text-sm disabled:opacity-40 shadow-md shadow-purple-300/40 dark:shadow-purple-900/30 transition"
            >
              <span className="sm:hidden">{index + 1 < questions.length ? 'Next' : 'Results'}</span>
              <span className="hidden sm:inline">{index + 1 < questions.length ? 'Next Question' : 'See Results'}</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          )}
        </div>
      </div>

      {phase === 'active' && (
        <div className="h-1.5 bg-gray-100 dark:bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] transition-all duration-300"
            style={{ width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>
      )}

      {/* Widened from max-w-xl to max-w-2xl — a wider card means the question
          text and option labels wrap onto fewer lines, which reduces the
          card's total height enough that, combined with the tighter spacing
          below, the whole question + the sticky Next button now fit inside
          one screen without needing to scroll (this was happening on both
          mobile and large screens).
          lg:flex-none here too — this wrapper was still flex-1 even after
          its child stopped stretching on large screens, so it kept eating
          all the leftover viewport height itself and left a dead gap
          between the card and the button below it (the button is this
          div's sticky sibling, not a child of it, so stretching THIS div is
          what was pushing the gap in above it). Without flex-1 here on
          large screens, the div just sizes to the card's real height and
          the button sits right after it, no gap. Mobile is unaffected —
          still flex-1 there, same reachable-button-at-the-bottom layout. */}
      {/* max-w-2xl on mobile (unchanged), max-w-6xl on large screens — wide
          enough for the question card and the discussion panel to sit side
          by side as two real columns instead of one stacking on top of the
          other, which was the actual cause of the large-screen scrolling:
          comments were being appended inside the question card itself, so
          every comment posted made that one column taller and taller. */}
      <div className="flex-1 lg:flex-none flex flex-col max-w-2xl lg:max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {phase === 'loading' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 text-[#7c3aed] animate-spin" />
            <p className="text-sm text-gray-500 dark:text-gray-400">Loading questions…</p>
          </div>
        )}

        {phase === 'error' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
            <p className="text-sm text-red-500 max-w-xs">{errorMsg}</p>
            <button
              onClick={loadBatch}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition text-sm font-medium"
            >
              <RotateCcw className="w-4 h-4" /> Try again
            </button>
          </div>
        )}

        {phase === 'finished' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#1e3a5f] flex items-center justify-center">
              <Award className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1e3a5f] dark:text-white mb-1.5">
                You scored {score} / {questions.length}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
                {PORTAL_LINKS_ENABLED
                  ? 'Want to make it official - a timed attempt and a verifiable certificate you can share?'
                  : 'Nice work! Practice again to keep improving.'}
              </p>
            </div>
            <div className="w-full space-y-3">
              <PortalLink
                href="/register"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white rounded-full font-semibold shadow-lg shadow-purple-300/50 dark:shadow-purple-900/30"
              >
                <Award className="w-4 h-4" /> Create Free Account for Certificate
              </PortalLink>
              <button
                onClick={loadBatch}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 border-2 border-[#1e3a5f] dark:border-purple-400 text-[#1e3a5f] dark:text-purple-400 rounded-full font-semibold"
              >
                <RotateCcw className="w-4 h-4" /> Practice Again
              </button>
              <Link prefetch={false} href={backHref} className="block text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition pt-1">
                Back to {subjectName}
              </Link>
            </div>
          </div>
        )}

        {/* justify-center balances the gap on mobile (matches loading/error/
            finished above) — but on a large desktop viewport, splitting one
            big gap into two still leaves a noticeable gap above the button.
            lg:flex-none stops this block from stretching to fill the full
            viewport height at all on large screens, so the button just sits
            right after the content instead of being pinned to the bottom
            with dead space above it. Mobile keeps the full-height, always-
            reachable-button layout, which is the right call there. */}
        {phase === 'active' && current && (
          // Reference layout (PakMCQs.com): a main content column — question
          // then comments stacked, same as mobile — plus a subjects sidebar
          // on the right, large screens only. Mobile: single column, sidebar
          // hidden entirely (see SubjectsSidebar's own hidden lg:block).
          // lg:items-stretch (not items-start) — both columns now stretch to
          // match the row's height, whichever one ends up taller. The
          // Discussion card's flex-1 below is what actually absorbs the
          // extra space (see comment there), so the two cards' bottoms line
          // up evenly instead of one trailing off much shorter than the
          // other.
          <div className="flex-1 lg:flex-none grid lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)] lg:gap-6 lg:items-stretch relative">
            {/* Decorative fill for the otherwise-empty space around a short
                question on a large screen — soft, blurred, non-interactive.
                Same pattern already used on the subject page hero. */}
            <div className="hidden lg:block absolute -top-10 -right-16 w-72 h-72 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-blob-1 pointer-events-none" />
            <div className="hidden lg:block absolute -bottom-16 -left-16 w-64 h-64 bg-[#1e3a5f]/10 dark:bg-[#1e3a5f]/20 rounded-full blur-3xl animate-blob-2 pointer-events-none" />

            <div className="relative z-10 flex-1 flex flex-col justify-center lg:justify-start lg:h-full min-w-0">
              {/* Phones and tablets: a slim progress strip (laptops have the progress card in the sidebar). */}
              <div className="lg:hidden mb-3 flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] px-3.5 py-2 text-white shadow-sm">
                <div className="flex-1 min-w-0">
                  <div className="h-1.5 rounded-full bg-white/25 overflow-hidden">
                    <div className="h-full rounded-full bg-white transition-all duration-300" style={{ width: `${questions.length ? ((index + (answered ? 1 : 0)) / questions.length) * 100 : 0}%` }} />
                  </div>
                </div>
                <span className="text-xs font-semibold whitespace-nowrap">{index + (answered ? 1 : 0)}/{questions.length}</span>
                <span className="text-xs font-semibold whitespace-nowrap bg-white/20 rounded-full px-2 py-0.5">Score {score}</span>
              </div>
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-800 p-4 lg:p-6 shadow-sm hover:shadow-lg dark:hover:shadow-purple-900/10 transition-shadow duration-300">
                <div className="flex items-center justify-end mb-2.5">
                  {current.difficulty && (
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold capitalize ${diffBadge[current.difficulty] || ''}`}>
                      {current.difficulty}
                    </span>
                  )}
                </div>

                {/* Hover accent — a thin gradient bar slides in and the text
                    shifts to the brand purple, both on hover only (desktop).
                    Restrained on purpose: no bounce/scale/wobble, just a
                    clean 200ms color + width transition, so it reads as
                    "polished," not playful. */}
                <div className="group flex items-start gap-3 mb-4">
                  <span className="hidden lg:block w-0 group-hover:w-1 h-6 mt-0.5 rounded-full bg-gradient-to-b from-[#7c3aed] to-[#1e3a5f] transition-all duration-200 flex-shrink-0" />
                  <p className="text-base font-semibold text-[#1e3a5f] dark:text-white group-hover:text-[#7c3aed] dark:group-hover:text-purple-300 leading-snug transition-colors duration-200">
                    {cleanQuestionText(current.question_text)}
                  </p>
                </div>

                {/* Large, thumb-friendly tap targets — this is the part that
                    matters most on a phone, more than any visual polish.
                    Border is solid gray-300/gray-600 (not the barely-visible
                    gray-200) and text is near-black — every option should
                    read identically at rest, not just most of them. */}
                <div className="space-y-2.5 mb-3">
                  {current.options.map((opt) => {
                    const isSelected = selectedId === opt.id;
                    const showCorrect = answered && opt.is_correct;
                    const showWrong = answered && isSelected && !opt.is_correct;
                    return (
                      <div key={opt.id}>
                      <button
                        onClick={() => pickOption(opt.id, opt.is_correct)}
                        disabled={answered}
                        className={`w-full text-left px-4 py-3.5 rounded-2xl text-sm border-2 transition flex items-center justify-between gap-2 ${
                          showCorrect
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-400 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-400'
                            : showWrong
                            ? 'bg-red-50 dark:bg-red-500/10 border-red-400 dark:border-red-500/50 text-red-600 dark:text-red-400'
                            : 'border-gray-300 dark:border-gray-600 text-black dark:text-gray-100 hover:border-[#7c3aed]/60 hover:bg-purple-50/40 dark:hover:bg-purple-500/5 active:border-[#7c3aed] active:bg-purple-50/50 dark:active:bg-purple-500/5'
                        } ${answered && !showCorrect && !showWrong ? 'opacity-50' : ''}`}
                      >
                        <span className="flex-1">{opt.option_text}</span>
                        {showCorrect && <CheckCircle2 className="w-5 h-5 flex-shrink-0" />}
                        {showWrong && <XCircle className="w-5 h-5 flex-shrink-0" />}
                      </button>
                      {/* Hidden until the visitor answers; then shown right under the option they chose. */}
                      {answered && isSelected && current.explanation && (
                        <p className={`mt-2 ml-1 text-sm leading-relaxed rounded-xl border p-3 ${
                          opt.is_correct
                            ? 'bg-emerald-50/60 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/30 text-gray-700 dark:text-gray-200'
                            : 'bg-red-50/60 dark:bg-red-500/5 border-red-200 dark:border-red-500/30 text-gray-700 dark:text-gray-200'
                        }`}>
                          <span className="font-semibold">Explanation:</span> {current.explanation}
                        </p>
                      )}
                      </div>
                    );
                  })}
                </div>

              </div>

              {/* Ad 1: below the question card, with a wide gap (mt-10) so it can never be tapped by
                  mistake instead of an option. Stays the same while the student moves through questions. */}
              <AdSlot slot={AD_SLOTS.practiceBelowQuiz} minHeight={280} className="mt-10 mb-2" />

              {/* Comments directly below the question — same column, same
                  as the reference site — not beside it. lg:flex-1 is what
                  makes the even-spacing fix above actually work: once the
                  column is stretched to match the sidebar's height, this
                  card grows to absorb the leftover space (QuestionComments-
                  Section itself is already h-full internally) instead of
                  leaving a gap between it and the bottom of the sidebar. */}
              <div className="mt-4 lg:flex-1 lg:flex lg:flex-col bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-800 p-4 lg:p-6 shadow-sm">
                <QuestionCommentsSection questionId={current.id} />
              </div>

              {/* Ad 2: after the discussion, where a student finishes and looks for the next subject. */}
              <AdSlot slot={AD_SLOTS.practiceSubjectsList} minHeight={250} className="mt-8" />
            </div>

            <SubjectsSidebar categoryTree={categoryTree} subjectName={subjectName} index={index} total={questions.length} score={score} answered={answered} />
          </div>
        )}
      </div>
    </div>
  );
}
