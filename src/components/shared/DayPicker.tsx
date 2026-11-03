'use client';

import { useRouter } from 'next/navigation';
import { CalendarDays } from 'lucide-react';

// "Today / Yesterday / pick a date" shortcut for the Jobs and Blog pages.
// Goes to /jobs/daily/YYYY-MM-DD or /blog/daily/YYYY-MM-DD (Pakistan time).
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
const dayStr = (offsetDays = 0) => new Date(Date.now() + PKT_OFFSET_MS - offsetDays * 86400000).toISOString().slice(0, 10);

export default function DayPicker({ kind, active }: { kind: 'jobs' | 'blog'; active?: string }) {
  const router = useRouter();
  const go = (d: string) => router.push(`/${kind}/daily/${d}`);
  const label = kind === 'jobs' ? 'jobs' : 'articles';
  const today = dayStr(0);
  const btn = 'px-3 py-1.5 rounded-lg text-xs font-medium border transition';
  const on = 'bg-[#7c3aed] text-white border-[#7c3aed]';
  const off = 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800';
  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400">
        <CalendarDays className="w-4 h-4" /> Browse {label} by day:
      </span>
      <button type="button" onClick={() => go(today)} className={`${btn} ${active === today ? on : off}`}>Today</button>
      <button type="button" onClick={() => go(dayStr(1))} className={`${btn} ${active === dayStr(1) ? on : off}`}>Yesterday</button>
      <input
        type="date"
        max={today}
        value={active || ''}
        onChange={(e) => e.target.value && go(e.target.value)}
        aria-label={`Pick a date to see ${label}`}
        className="px-2.5 py-1.5 rounded-lg text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] text-gray-700 dark:text-gray-200"
      />
    </div>
  );
}
