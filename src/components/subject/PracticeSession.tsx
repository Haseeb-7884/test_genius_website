'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, XCircle, RotateCcw, Award, Loader2 } from 'lucide-react';
import PortalLink from '../layout/PortalLink';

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

const BATCH_SIZE = 10;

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

export default function PracticeSession({
  subcategoryId, subjectName, backHref,
}: { subcategoryId: string; subjectName: string; backHref: string }) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [questions, setQuestions] = useState<GuestQuestion[]>([]);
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
        body: JSON.stringify({ subcategoryId, limit: BATCH_SIZE }),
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
  useEffect(() => { loadBatch(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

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
      {/* Minimal top bar — just a way back and, while active, the progress.
          No site nav/footer competing for a mobile visitor's attention. */}
      <div className="sticky top-0 z-10 bg-white dark:bg-[#1e293b] border-b border-gray-100 dark:border-gray-800 px-4 py-3 flex items-center gap-3">
        <Link href={backHref} className="p-1.5 -ml-1.5 rounded-lg text-gray-400 hover:text-[#7c3aed] hover:bg-gray-100 dark:hover:bg-white/5 transition flex-shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#1e3a5f] dark:text-white truncate">{subjectName}</p>
          {phase === 'active' && (
            <p className="text-xs text-gray-400">Question {index + 1} of {questions.length}</p>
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

      <div className="flex-1 flex flex-col max-w-xl w-full mx-auto px-4 py-6">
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
                Want to make it official — a timed attempt and a verifiable certificate you can share?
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
              <Link href={backHref} className="block text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition pt-1">
                Back to {subjectName}
              </Link>
            </div>
          </div>
        )}

        {/* justify-center — matches the loading/error/finished phases above.
            Without it, a short question (no explanation, few options) left
            this block top-aligned inside its flex-1 area, dumping all the
            leftover vertical space as one big empty gap right above the
            sticky "Next Question" bar instead of spread evenly. */}
        {phase === 'active' && current && (
          <div className="flex-1 flex flex-col justify-center">
            <div className="flex items-center justify-end mb-3">
              {current.difficulty && (
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold capitalize ${diffBadge[current.difficulty] || ''}`}>
                  {current.difficulty}
                </span>
              )}
            </div>

            <p className="text-base font-semibold text-[#1e3a5f] dark:text-white mb-5 leading-snug">{cleanQuestionText(current.question_text)}</p>

            {/* Large, thumb-friendly tap targets — this is the part that
                matters most on a phone, more than any visual polish. */}
            <div className="space-y-3 mb-4">
              {current.options.map((opt) => {
                const isSelected = selectedId === opt.id;
                const showCorrect = answered && opt.is_correct;
                const showWrong = answered && isSelected && !opt.is_correct;
                return (
                  <button
                    key={opt.id}
                    onClick={() => pickOption(opt.id, opt.is_correct)}
                    disabled={answered}
                    className={`w-full text-left px-4 py-4 rounded-2xl text-sm border-2 transition flex items-center justify-between gap-2 ${
                      showCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-400 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-400'
                        : showWrong
                        ? 'bg-red-50 dark:bg-red-500/10 border-red-400 dark:border-red-500/50 text-red-600 dark:text-red-400'
                        : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 active:border-[#7c3aed] active:bg-purple-50/50 dark:active:bg-purple-500/5'
                    } ${answered && !showCorrect && !showWrong ? 'opacity-50' : ''}`}
                  >
                    <span className="flex-1">{opt.option_text}</span>
                    {showCorrect && <CheckCircle2 className="w-5 h-5 flex-shrink-0" />}
                    {showWrong && <XCircle className="w-5 h-5 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>

            {answered && current.explanation && (
              <p className="text-xs text-gray-500 dark:text-gray-400 bg-white dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-xl p-3 mb-4">
                {current.explanation}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Sticky bottom action — reachable with a thumb without scrolling,
          same reason the top bar stays minimal. */}
      {phase === 'active' && current && (
        <div className="sticky bottom-0 bg-white dark:bg-[#1e293b] border-t border-gray-100 dark:border-gray-800 p-4">
          <button
            onClick={next}
            disabled={!answered}
            className="w-full py-3.5 bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white rounded-full font-semibold disabled:opacity-40 shadow-lg shadow-purple-300/50 dark:shadow-purple-900/30 max-w-xl mx-auto block"
          >
            {index + 1 < questions.length ? 'Next Question' : 'See Results'}
          </button>
        </div>
      )}
    </div>
  );
}
