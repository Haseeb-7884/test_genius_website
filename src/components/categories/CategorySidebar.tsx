import Link from 'next/link';
import { BarChart3, Briefcase, ArrowRight } from 'lucide-react';
import { WHATSAPP_CHANNEL_URL } from '../../lib/siteConfig';
import type { FooterLink } from '../../lib/data';

interface Props {
  totalMCQs: number;
  subjectCount: number;
  easy: number;
  medium: number;
  hard: number;
  jobs: FooterLink[];
}

// Own copy of the WhatsApp mark so this server-rendered column does not pull the contact form's code into the page.
function WhatsAppMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.004 3C9.374 3 3.998 8.373 3.998 15c0 2.357.675 4.556 1.838 6.42L3 29l7.76-2.787A12.93 12.93 0 0 0 16.004 27C22.634 27 28 21.627 28 15S22.634 3 16.004 3Zm0 23.4a10.36 10.36 0 0 1-5.288-1.447l-.379-.225-4.605 1.654 1.527-4.578-.246-.392A10.36 10.36 0 0 1 5.6 15c0-5.744 4.66-10.4 10.404-10.4C21.742 4.6 26.4 9.256 26.4 15S21.742 26.4 16.004 26.4Zm5.723-7.797c-.313-.157-1.853-.914-2.14-1.018-.287-.105-.497-.157-.706.157-.21.313-.812 1.018-.996 1.227-.183.21-.366.236-.679.079-.313-.157-1.322-.487-2.518-1.553-.931-.83-1.56-1.856-1.744-2.17-.183-.314-.02-.483.138-.64.141-.14.313-.366.47-.549.157-.183.209-.314.313-.523.105-.21.052-.392-.026-.549-.079-.157-.706-1.701-.967-2.33-.254-.612-.512-.529-.706-.539l-.601-.01c-.209 0-.549.078-.837.392-.287.313-1.096 1.07-1.096 2.61s1.122 3.028 1.278 3.237c.157.21 2.21 3.374 5.354 4.732.748.323 1.33.516 1.785.66.75.239 1.433.205 1.973.124.602-.09 1.853-.757 2.114-1.488.261-.732.261-1.358.183-1.488-.078-.131-.287-.21-.6-.366Z" />
    </svg>
  );
}

const card = 'rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-5 shadow-sm';

// Right-hand column of a category page (about 30% on laptops, below the content on phones).
// Server component: no client JavaScript, all numbers come from the page's own data.
export default function CategorySidebar({ totalMCQs, subjectCount, easy, medium, hard, jobs }: Props) {
  const levelTotal = easy + medium + hard;
  const pct = (n: number) => (levelTotal ? (n / levelTotal) * 100 : 0);

  return (
    <aside className="space-y-5 lg:sticky lg:top-24 self-start" aria-label="Category summary">
      <section className={card}>
        <h2 className="text-sm font-bold text-[#1e3a5f] dark:text-white flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-[#7c3aed]" /> Quick facts
        </h2>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="rounded-xl bg-purple-50 dark:bg-purple-500/10 p-3">
            <p className="text-2xl font-bold text-[#7c3aed]">{totalMCQs.toLocaleString()}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">MCQs</p>
          </div>
          <div className="rounded-xl bg-purple-50 dark:bg-purple-500/10 p-3">
            <p className="text-2xl font-bold text-[#7c3aed]">{subjectCount.toLocaleString()}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Subject{subjectCount === 1 ? '' : 's'}</p>
          </div>
        </div>
        {levelTotal > 0 && (
          <>
            <div className="flex h-2.5 rounded-full overflow-hidden bg-gray-100 dark:bg-white/10" role="img" aria-label={`${easy} easy, ${medium} medium, ${hard} hard questions`}>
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
      </section>

      {jobs.length > 0 && (
        <section className={card}>
          <h2 className="text-sm font-bold text-[#1e3a5f] dark:text-white flex items-center gap-2 mb-3">
            <Briefcase className="w-4 h-4 text-[#7c3aed]" /> Latest jobs
          </h2>
          <ul className="divide-y divide-gray-100 dark:divide-white/10">
            {jobs.slice(0, 5).map((j) => (
              <li key={j.href}>
                <Link prefetch={false} href={j.href} className="block py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:text-[#7c3aed] dark:hover:text-purple-300 leading-snug line-clamp-2 transition">
                  {j.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link prefetch={false} href="/jobs" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#7c3aed] hover:underline">
            See all jobs <ArrowRight className="w-3 h-3" />
          </Link>
        </section>
      )}

      <a
        href={WHATSAPP_CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[#25d366] to-[#128c4a] p-5 text-white shadow-sm hover:shadow-md transition"
      >
        <WhatsAppMark className="w-9 h-9 flex-shrink-0" />
        <span>
          <span className="block text-sm font-bold">Follow our WhatsApp channel</span>
          <span className="block text-xs text-white/85">New MCQs, jobs and exam updates</span>
        </span>
      </a>
    </aside>
  );
}
