'use client';

import { useEffect, useState } from 'react';
import { MessageCircle, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { fetchQuestionComments, submitQuestionComment, PublicQuestionComment } from '../../lib/questionCommentsDb';

// ── Community Discussion, Phase 3: the actual guest-facing UI ──────────────
// Client requirement: "Each MCQ page should feature a comment section where
// aspirants debate answers, clarify ambiguous options, and share
// shortcuts." Guest practice mode only, one thread per question (see
// question_comments migration + questionCommentsDb.ts for the schema and
// the "live immediately, admin hides/deletes after" moderation model).
//
// This is now its OWN card, rendered beside the question card on large
// screens (see PracticeSession.tsx's two-column grid) rather than appended
// inside the question card — that was the real cause of large-screen
// scrolling: every comment posted made that one column taller and taller.
// Side by side, the page's height is capped by whichever column is taller,
// not by their combined total.
//
// On mobile there's only one column (comments stack below the question),
// so height still matters there — the list caps at the latest
// MOBILE_COMMENT_CAP comments via a responsive "hidden" class per item
// (same pattern as the homepage/subject-page "latest questions" grids),
// not by fetching fewer: the fetch always pulls the same page of recent
// comments, only which ones render differs per screen size.
const MOBILE_COMMENT_CAP = 8;

const initialForm = { name: '', email: '', comment: '', website: '' };

export default function QuestionCommentsSection({ questionId }: { questionId: string }) {
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<PublicQuestionComment[]>([]);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submittedPublished, setSubmittedPublished] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchQuestionComments(questionId).then((data) => {
      if (!cancelled) { setComments(data); setLoading(false); }
    });
    return () => { cancelled = true; };
  }, [questionId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await submitQuestionComment({ questionId, ...form });
    setSubmitting(false);

    if (!result.ok) { setError(result.error || 'Something went wrong.'); return; }

    // Published comments show right away instead of waiting on a refetch. A comment that is waiting for
    // the admin is NOT added to the list; the visitor just sees a short thank-you.
    const published = result.published !== false;
    if (published) {
      setComments((prev) => [
        { id: `local-${Date.now()}`, guest_name: form.name.trim(), comment: form.comment.trim(), created_at: new Date().toISOString() },
        ...prev,
      ]);
    }
    setForm(initialForm);
    setSubmittedPublished(published);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="flex flex-col h-full min-w-0">
      <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#1e3a5f] dark:text-white mb-3">
        <MessageCircle className="w-4 h-4 text-[#7c3aed]" /> Discussion{comments.length > 0 ? ` (${comments.length})` : ''}
      </h3>

      {/* Own scroll area on large screens, capped to roughly match the
          question card's height, so a busy thread scrolls WITHIN this
          panel instead of growing the whole page. On mobile the list is
          capped by item count instead (see MOBILE_COMMENT_CAP below), so no
          height cap/scroll is needed there — it's already short. */}
      <div className="lg:max-h-72 lg:overflow-y-auto lg:pr-1 mb-3 space-y-2.5">
        {loading ? (
          <p className="text-xs text-gray-400">Loading discussion…</p>
        ) : comments.length === 0 ? (
          <p className="text-xs text-gray-400">No comments yet — be the first to debate this one.</p>
        ) : (
          comments.map((c, i) => (
            <div
              key={c.id}
              className={`bg-gray-50 dark:bg-white/[0.03] rounded-lg p-3 border border-gray-100 dark:border-gray-800 min-w-0 ${i >= MOBILE_COMMENT_CAP ? 'hidden lg:block' : ''}`}
            >
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-xs font-semibold text-gray-800 dark:text-white break-words">{c.guest_name}</span>
                <span className="text-[11px] text-gray-400">
                  {new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 whitespace-pre-wrap break-words">{c.comment}</p>
            </div>
          ))
        )}
        {!loading && comments.length > MOBILE_COMMENT_CAP && (
          <p className="lg:hidden text-[11px] text-gray-400 text-center pt-1">
            Showing the latest {MOBILE_COMMENT_CAP} of {comments.length} comments.
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-2 mt-auto pt-2 border-t border-gray-100 dark:border-gray-800">
        {/* Honeypot — hidden from real visitors, bots fill every field */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
          className="sr-only"
          aria-hidden="true"
        />

        <div className="grid sm:grid-cols-2 gap-2">
          <input
            type="text"
            required
            maxLength={80}
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="w-full min-w-0 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7c3aed] bg-white dark:bg-gray-800 text-black dark:text-white"
          />
          <input
            type="email"
            required
            placeholder="Email (not published)"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            className="w-full min-w-0 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7c3aed] bg-white dark:bg-gray-800 text-black dark:text-white"
          />
        </div>

        <textarea
          required
          rows={2}
          maxLength={2000}
          placeholder="Debate the answer, flag an ambiguous option, or share a shortcut…"
          value={form.comment}
          onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
          className="w-full min-w-0 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7c3aed] bg-white dark:bg-gray-800 text-black dark:text-white resize-none"
        />

        {error && <p className="text-[11px] text-red-500">{error}</p>}
        {submitted && (
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 flex-shrink-0" /> {submittedPublished ? 'Posted.' : 'Thanks! Your comment will appear after review.'}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#7c3aed] text-white rounded-lg text-xs font-medium hover:bg-[#6d28d9] transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Posting…</> : <><Send className="w-3.5 h-3.5" /> Post Comment</>}
        </button>
      </form>
    </div>
  );
}
