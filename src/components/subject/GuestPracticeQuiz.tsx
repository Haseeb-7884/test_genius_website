import Link from 'next/link';
import { Brain } from 'lucide-react';

// ── Guest (no-login) practice — entry card ──────────────────────────────────
// Just the "try it now" invitation on the subject page itself. Tapping it
// navigates to the actual practice session at /subject/[slug]/practice
// (see PracticeSession.tsx) rather than loading questions in place — a
// dedicated, minimal full page is simpler to use on a phone than a card
// embedded inside a longer page with related-content sections below it,
// which is where most visitors are coming from.
//
// The "sign in for unlimited practice" messaging lives up in the hero
// (page.tsx), next to "Sign in for a timed quiz & certificate" — not here —
// so both sign-in reasons sit side by side above the fold instead of being
// stacked under this card.
export default function GuestPracticeQuiz({ subjectSlug, subjectName, limit = 20 }: { subjectSlug: string; subjectName: string; limit?: number }) {
  return (
    <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-6 text-center">
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#1e3a5f] flex items-center justify-center">
        <Brain className="w-7 h-7 text-white" />
      </div>
      <h3 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-1.5">Try it now — free, no signup</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-5 max-w-sm mx-auto">
        Answer {limit} {subjectName} questions — a mix of easy, medium, and hard — and see instantly if you got them right. Nothing to create, nothing saved.
      </p>
      <Link
        href={`/subject/${subjectSlug}/practice`}
        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white rounded-full hover:scale-[1.03] active:scale-[0.98] transition-all font-semibold shadow-lg shadow-purple-300/50 dark:shadow-purple-900/30"
      >
        <Brain className="w-4.5 h-4.5" /> Start Free Practice
      </Link>
    </div>
  );
}
