'use client';

import { useEffect, useState } from 'react';
import { MessageCircle, Send, CheckCircle2, Loader2, CornerDownRight } from 'lucide-react';
import { fetchApprovedComments, submitComment, PublicComment, CommentTarget } from '../../lib/commentsDb';

type Props = CommentTarget;

const initialForm = { name: '', email: '', comment: '', website: '' };

export default function CommentsSection({ blogId, jobId }: Props) {
  const [comments, setComments] = useState<PublicComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchApprovedComments({ blogId, jobId }).then((data) => {
      if (!cancelled) { setComments(data); setLoading(false); }
    });
    return () => { cancelled = true; };
  }, [blogId, jobId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await submitComment({ blogId, jobId, ...form });
    setSubmitting(false);

    if (!result.ok) { setError(result.error || 'Something went wrong.'); return; }
    setForm(initialForm);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 6000);
  };

  return (
    // One card, identical on jobs and articles, kept compact.
    <section id="comments" className="min-w-0 overflow-hidden bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-4 sm:p-6">
      <h2 className="text-base sm:text-lg font-bold text-[#1e3a5f] dark:text-white mb-3 flex items-center gap-2 break-words">
        <MessageCircle className="w-5 h-5 text-[#7c3aed] flex-shrink-0" />
        Comments {!loading && comments.length > 0 && <span className="text-gray-400 font-normal text-base">({comments.length})</span>}
      </h2>

      {/* List */}
      <div className="space-y-3 mb-4 min-w-0">
        {loading ? (
          <p className="text-sm text-gray-400">Loading comments…</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-gray-400">No comments yet. Be the first to share your thoughts.</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="min-w-0 bg-gray-50 dark:bg-white/[0.03] rounded-xl px-4 py-3 border border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="text-sm font-semibold text-gray-800 dark:text-white break-words">{c.guest_name}</span>
                <span className="text-xs text-gray-400">
                  {new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 break-words whitespace-pre-wrap">{c.comment}</p>

              {c.reply && (
                <div className="mt-3 ml-3 sm:ml-5 pl-3 border-l-2 border-[#7c3aed]/40 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1 text-xs font-semibold text-[#7c3aed]">
                    <CornerDownRight className="w-3.5 h-3.5 flex-shrink-0" /> TestGenius Team
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 break-words whitespace-pre-wrap">{c.reply}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Guest post form */}
      <form onSubmit={handleSubmit} className="min-w-0 pt-4 border-t border-gray-100 dark:border-gray-700 space-y-2.5">
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">Leave a comment</p>

        {/* Honeypot — hidden from real visitors via CSS, bots fill every field */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
          className="sr-only"
          aria-hidden="true"
        />

        <div className="grid sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            required
            maxLength={80}
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="w-full min-w-0 px-3.5 py-2.5 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7c3aed] bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <input
            type="email"
            required
            placeholder="Your email (not published)"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            className="w-full min-w-0 px-3.5 py-2.5 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7c3aed] bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
        </div>

        <textarea
          required
          rows={2}
          maxLength={2000}
          placeholder="Write your comment…"
          value={form.comment}
          onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
          className="w-full min-w-0 px-3.5 py-2.5 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7c3aed] bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
        />

        {error && <p className="text-xs text-red-500">{error}</p>}
        {submitted && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> Thanks! Your comment is awaiting review and will appear once approved.
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 px-4 py-2 bg-[#7c3aed] text-white rounded-lg text-sm font-medium hover:bg-[#6d28d9] transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Posting…</> : <><Send className="w-4 h-4" /> Post Comment</>}
        </button>
      </form>
    </section>
  );
}
