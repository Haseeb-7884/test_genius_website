import Link from 'next/link';
import { Brain, ArrowRight } from 'lucide-react';
import { WHATSAPP_CHANNEL_URL } from '../../lib/siteConfig';
import type { QuestionListItem } from '../../types';
import SubjectLatestQuestions from './SubjectLatestQuestions';

interface Props {
  subjectSlug: string;
  total: number;
  easy: number;
  medium: number;
  hard: number;
  latestQuestions: QuestionListItem[];
}

const card = 'rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-5 shadow-sm';

// Right-hand column of a subject page (about 30% on laptops, below the content on phones).
export default function SubjectSidebar({ subjectSlug, total, easy, medium, hard, latestQuestions }: Props) {
  const levelTotal = easy + medium + hard;
  const pct = (n: number) => (levelTotal ? (n / levelTotal) * 100 : 0);

  return (
    <aside className="space-y-5 lg:sticky lg:top-24 self-start" aria-label="Practice summary">
      {/* The page's top section already has the practice button on phones, so this card is for laptops. */}
      {total > 0 && (
        <section className={`${card} hidden lg:block`}>
          <h2 className="text-sm font-bold text-[#1e3a5f] dark:text-white flex items-center gap-2 mb-3">
            <Brain className="w-4 h-4 text-[#7c3aed]" /> Practice this subject
          </h2>
          <p className="text-2xl font-bold text-[#7c3aed]">{total.toLocaleString()} <span className="text-xs font-medium text-gray-500 dark:text-gray-400">MCQs</span></p>
          {levelTotal > 0 && (
            <>
              <div className="flex h-2.5 rounded-full overflow-hidden bg-gray-100 dark:bg-white/10 mt-3" role="img" aria-label={`${easy} easy, ${medium} medium, ${hard} hard questions`}>
                <div className="bg-emerald-500" style={{ width: `${pct(easy)}%` }} />
                <div className="bg-amber-400" style={{ width: `${pct(medium)}%` }} />
                <div className="bg-red-500" style={{ width: `${pct(hard)}%` }} />
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                <li className="flex items-center justify-between"><span className="flex items-center gap-2"><i className="w-2 h-2 rounded-full bg-emerald-500" />Easy</span><b>{easy.toLocaleString()}</b></li>
                <li className="flex items-center justify-between"><span className="flex items-center gap-2"><i className="w-2 h-2 rounded-full bg-amber-400" />Medium</span><b>{medium.toLocaleString()}</b></li>
                <li className="flex items-center justify-between"><span className="flex items-center gap-2"><i className="w-2 h-2 rounded-full bg-red-500" />Hard</span><b>{hard.toLocaleString()}</b></li>
              </ul>
            </>
          )}
          <Link
            prefetch={false}
            href={`/subject/${subjectSlug}/practice`}
            className="mt-4 flex items-center justify-center gap-1.5 w-full rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-sm font-semibold py-2.5 transition"
          >
            Start free practice <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      )}

      <SubjectLatestQuestions questions={latestQuestions} />

      <a
        href={WHATSAPP_CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[#25d366] to-[#128c4a] p-5 text-white shadow-sm hover:shadow-md transition"
      >
        <svg viewBox="0 0 32 32" fill="currentColor" className="w-9 h-9 flex-shrink-0" aria-hidden="true">
          <path d="M16.004 3C9.374 3 3.998 8.373 3.998 15c0 2.357.675 4.556 1.838 6.42L3 29l7.76-2.787A12.93 12.93 0 0 0 16.004 27C22.634 27 28 21.627 28 15S22.634 3 16.004 3Zm0 23.4a10.36 10.36 0 0 1-5.288-1.447l-.379-.225-4.605 1.654 1.527-4.578-.246-.392A10.36 10.36 0 0 1 5.6 15c0-5.744 4.66-10.4 10.404-10.4C21.742 4.6 26.4 9.256 26.4 15S21.742 26.4 16.004 26.4Zm5.723-7.797c-.313-.157-1.853-.914-2.14-1.018-.287-.105-.497-.157-.706.157-.21.313-.812 1.018-.996 1.227-.183.21-.366.236-.679.079-.313-.157-1.322-.487-2.518-1.553-.931-.83-1.56-1.856-1.744-2.17-.183-.314-.02-.483.138-.64.141-.14.313-.366.47-.549.157-.183.209-.314.313-.523.105-.21.052-.392-.026-.549-.079-.157-.706-1.701-.967-2.33-.254-.612-.512-.529-.706-.539l-.601-.01c-.209 0-.549.078-.837.392-.287.313-1.096 1.07-1.096 2.61s1.122 3.028 1.278 3.237c.157.21 2.21 3.374 5.354 4.732.748.323 1.33.516 1.785.66.75.239 1.433.205 1.973.124.602-.09 1.853-.757 2.114-1.488.261-.732.261-1.358.183-1.488-.078-.131-.287-.21-.6-.366Z" />
        </svg>
        <span>
          <span className="block text-sm font-bold">Follow our WhatsApp channel</span>
          <span className="block text-xs text-white/85">New MCQs, jobs and exam updates</span>
        </span>
      </a>
    </aside>
  );
}
