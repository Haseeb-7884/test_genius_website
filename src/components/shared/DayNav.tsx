import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { shiftDay, todayPKT } from '../../lib/dayRange';

// Previous day / next day links shown on the per-day pages.
export default function DayNav({ kind, day }: { kind: 'jobs' | 'blog'; day: string }) {
  const today = todayPKT();
  const next = shiftDay(day, 1);
  const cls = 'inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition';
  return (
    <div className="flex items-center justify-between gap-2 mb-6">
      <Link prefetch={false} href={`/${kind}/daily/${shiftDay(day, -1)}`} className={cls}><ChevronLeft className="w-3.5 h-3.5" /> Previous day</Link>
      {next <= today
        ? <Link prefetch={false} href={`/${kind}/daily/${next}`} className={cls}>Next day <ChevronRight className="w-3.5 h-3.5" /></Link>
        : <span />}
    </div>
  );
}
