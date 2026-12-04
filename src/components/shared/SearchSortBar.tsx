'use client';

import { useState, useEffect, useTransition, type ReactNode } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Search, ArrowUpDown, Loader2 } from 'lucide-react';
import { trackContentEvent, normalizeKeyword } from '../../lib/trackContent';

interface SortOption {
  value: string;
  label: string;
}

interface Props {
  sortOptions: SortOption[];
  searchPlaceholder: string;
  // When set, what visitors type is logged (anonymously) for the admin trends page.
  trackSearch?: 'jobs' | 'blogs';
  // Optional extra control shown at the end of the bar (for example the cards/table switch).
  trailing?: ReactNode;
}

// Shared search + sort toolbar for Blog and Jobs list pages. Updates the
// URL's query params (?search=&sort=&page=) via client-side navigation —
// the actual data fetching still happens server-side in each page's Server
// Component, re-triggered automatically when the URL changes. This keeps
// every filtered state a real, shareable, bookmarkable URL.
export default function SearchSortBar({ sortOptions, searchPlaceholder, trackSearch, trailing }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(searchParams.get('search') || '');

  // Debounce search input — don't hit the server on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (searchValue.trim()) params.set('search', searchValue.trim());
      else params.delete('search');
      params.delete('page'); // reset to page 1 on a new search
      // Log the search once the visitor has paused typing (never partial words:
      // the 400 ms debounce already waits) — skip empty / 1-letter input and
      // unchanged text (e.g. when only the sort changed).
      const kw = normalizeKeyword(searchValue);
      if (trackSearch && kw.length >= 2 && kw !== (searchParams.get('search') || '').toLowerCase().trim()) {
        trackContentEvent({ type: trackSearch === 'jobs' ? 'search_jobs' : 'search_blogs', keyword: kw });
      }
      startTransition(() => router.push(`${pathname}?${params.toString()}`));
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchValue]);

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', value);
    params.delete('page');
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  };

  return (
    <div className="flex flex-row items-center gap-2 sm:gap-3 mb-5 sm:mb-8 bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-2 sm:p-3 shadow-sm">
      <div className="flex-1 min-w-0 relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-[#0f172a] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 text-sm transition"
        />
      </div>
      <div className="relative flex items-center gap-2 flex-shrink-0">
        <ArrowUpDown className="w-4 h-4 text-gray-400 flex-shrink-0 hidden sm:block" />
        <select
          value={searchParams.get('sort') || sortOptions[0].value}
          onChange={(e) => handleSortChange(e.target.value)}
          className="px-2.5 sm:px-4 py-2.5 max-w-[7.5rem] sm:max-w-none rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-[#0f172a] text-gray-700 dark:text-gray-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 transition cursor-pointer"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        {isPending && <Loader2 className="w-4 h-4 text-[#7c3aed] animate-spin flex-shrink-0" />}
        {trailing}
      </div>
    </div>
  );
}