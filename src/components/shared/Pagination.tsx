import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Server-rendered, crawlable pagination (plain links, ?page=N). Keeps every other query param.
export default function Pagination({ basePath, page, totalPages, params = {} }: {
  basePath: string; page: number; totalPages: number; params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;
  const href = (p: number) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v) q.set(k, v); });
    if (p > 0) q.set('page', String(p + 1)); // 1-based in the URL; page 1 is the clean URL
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  // 1 … 4 5 [6] 7 8 … 20
  const nums: (number | '…')[] = [];
  for (let i = 0; i < totalPages; i++) {
    if (i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 2) nums.push(i);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  const base = 'min-w-9 h-9 px-2 flex items-center justify-center rounded-lg text-sm font-medium transition';
  const idle = 'border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800';
  return (
    <nav aria-label="Pagination" className="flex flex-wrap justify-center items-center gap-2 mt-10">
      {page > 0 && <Link prefetch={false} href={href(page - 1)} rel="prev" className={`${base} ${idle} gap-1`}><ChevronLeft className="w-4 h-4" /> Prev</Link>}
      {nums.map((n, i) => n === '…'
        ? <span key={`d${i}`} className="px-1 text-gray-400">…</span>
        : <Link prefetch={false} key={n} href={href(n)} aria-current={n === page ? 'page' : undefined}
            className={`${base} ${n === page ? 'bg-[#7c3aed] text-white shadow-lg shadow-purple-900/20' : idle}`}>{n + 1}</Link>)}
      {page < totalPages - 1 && <Link prefetch={false} href={href(page + 1)} rel="next" className={`${base} ${idle} gap-1`}>Next <ChevronRight className="w-4 h-4" /></Link>}
    </nav>
  );
}
