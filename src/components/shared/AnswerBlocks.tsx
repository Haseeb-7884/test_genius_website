import { Lightbulb } from 'lucide-react';
import type { FaqItem } from '../../lib/structuredData';

// Direct-answer box shown right under the title: the text Google and AI
// answer engines are most likely to quote.
export function QuickAnswer({ text }: { text?: string | null }) {
  if (!text || !text.trim()) return null;
  return (
    <aside className="mb-6 min-w-0 overflow-hidden rounded-2xl border border-purple-200 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-500/10 p-4 flex gap-3" aria-label="Quick answer">
      <Lightbulb className="w-5 h-5 text-[#7c3aed] flex-shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#7c3aed] mb-1">Quick answer</p>
        <p className="text-gray-800 dark:text-gray-100 leading-relaxed text-[15px] sm:text-base break-words [overflow-wrap:anywhere]">{text.trim()}</p>
      </div>
    </aside>
  );
}

// Visible FAQ list (server-rendered, so crawlers see the full text). The same
// questions are also emitted as FAQPage structured data by the page.
export function FaqSection({ faqs }: { faqs?: FaqItem[] | null }) {
  const list = (faqs || []).filter((f) => f?.question?.trim() && f?.answer?.trim());
  if (list.length === 0) return null;
  return (
    <section className="mt-10" aria-label="Frequently asked questions">
      <h2 className="text-xl font-bold text-[#1e3a5f] dark:text-white mb-4">Frequently asked questions</h2>
      <div className="space-y-3">
        {list.map((f, i) => (
          <details key={i} className="group rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] px-4 py-3" open={i === 0}>
            <summary className="cursor-pointer font-semibold text-gray-900 dark:text-white list-none flex justify-between gap-3">
              <span>{f.question}</span>
              <span className="text-[#7c3aed] transition group-open:rotate-45 flex-shrink-0">+</span>
            </summary>
            <p className="mt-2 text-gray-700 dark:text-gray-300 leading-relaxed break-words [overflow-wrap:anywhere]">{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
