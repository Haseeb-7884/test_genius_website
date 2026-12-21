import Link from 'next/link';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

/**
 * Jobs / Blog pagination: at most 5 page numbers at a time, with First / Prev and Next / Last.
 *   Page 1:      1 2 3 4 5 …  Next ›  Last »
 *   Middle (7):  « First  ‹ Prev  … 5 6 7 8 9 …  Next ›  Last »
 *   Last (13):   « First  ‹ Prev  … 9 10 11 12 13
 * Server-rendered plain links (crawlable). `page` is 0-based; `href(i)` builds the URL for page i.
 * On phones the First/Prev/Next/Last buttons show icons only so the row fits on one line.
 */
export default function PagerNav({ page, totalPages, href }: { page: number; totalPages: number; href: (i: number) => string }) {
  if (totalPages <= 1) return null;
  const last = totalPages - 1;
  const WINDOW = 5;
  const start = Math.max(0, Math.min(page - 2, totalPages - WINDOW));
  const end = Math.min(last, start + WINDOW - 1);
  const nums = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const base = 'h-9 min-w-9 px-2.5 flex items-center justify-center gap-1 rounded-lg text-sm font-medium transition';
  const idle = 'border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-[#7c3aed] dark:hover:text-purple-300';
  const active = 'bg-[#7c3aed] text-white shadow-lg shadow-purple-900/20';
  // First / Prev / Next / Last: brand-coloured so they stand out from the page numbers.
  const nav = 'border border-[#7c3aed]/30 bg-purple-50 text-[#7c3aed] font-semibold hover:bg-[#7c3aed] hover:text-white hover:border-[#7c3aed] hover:shadow-md hover:shadow-purple-900/20 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-400/30 dark:hover:bg-[#7c3aed] dark:hover:text-white';
  const dots = <span className="px-0.5 text-gray-400 select-none" aria-hidden="true">…</span>;

  return (
    <nav aria-label="Pagination" className="flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 mt-10">
      {page > 0 && (
        <>
          <Link prefetch={false} href={href(0)} aria-label="First page" className={`${base} ${nav}`}>
            <ChevronsLeft className="w-4 h-4" /><span className="hidden sm:inline">First</span>
          </Link>
          <Link prefetch={false} href={href(page - 1)} rel="prev" aria-label="Previous page" className={`${base} ${nav}`}>
            <ChevronLeft className="w-4 h-4" /><span className="hidden sm:inline">Prev</span>
          </Link>
        </>
      )}

      {start > 0 && dots}
      {nums.map((n) => (
        <Link prefetch={false} key={n} href={href(n)} aria-current={n === page ? 'page' : undefined}
          aria-label={`Page ${n + 1}`} className={`${base} ${n === page ? active : idle}`}>
          {n + 1}
        </Link>
      ))}
      {end < last && dots}

      {page < last && (
        <>
          <Link prefetch={false} href={href(page + 1)} rel="next" aria-label="Next page" className={`${base} ${nav}`}>
            <span className="hidden sm:inline">Next</span><ChevronRight className="w-4 h-4" />
          </Link>
          <Link prefetch={false} href={href(last)} aria-label={`Last page (${totalPages})`} className={`${base} ${nav}`}>
            <span className="hidden sm:inline">Last</span><ChevronsRight className="w-4 h-4" />
          </Link>
        </>
      )}
    </nav>
  );
}
