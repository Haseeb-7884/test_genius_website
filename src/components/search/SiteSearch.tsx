'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { loadSearchIndex, searchItems, SEARCH_LABEL, type SearchItem } from '../../lib/siteSearch';

// Type-ahead search over subjects, categories, articles and jobs.
// variant 'nav' = compact box for the dark navbar, 'hero' = large box on the home page.
export default function SiteSearch({ variant = 'nav', onDone, className = '', up = false, initialQuery = '', inline = false, autoFocus = false, panel = false }: { autoFocus?: boolean; panel?: boolean; variant?: 'nav' | 'hero'; onDone?: () => void; className?: string; up?: boolean; initialQuery?: string; inline?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [items, setItems] = useState<SearchItem[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);

  const results = q.trim().length >= 2 ? searchItems(items, q, 6) : [];

  useEffect(() => {
    const out = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, []);

  const go = (url: string) => { setOpen(false); if (!inline) setQ(''); onDone?.(); router.push(url); };
  const submit = () => {
    if (!inline && active >= 0 && results[active]) return go(results[active].u);
    if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const hero = variant === 'hero';
  return (
    <div ref={box} className={`relative ${className}`}>
      <div className={hero
        ? 'flex items-center gap-3 bg-white dark:bg-[#1e293b] border border-gray-300 dark:border-white/15 rounded-full pl-5 pr-2 py-2 shadow-md focus-within:ring-2 focus-within:ring-[#7c3aed]'
        : `flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3 focus-within:bg-white/15 focus-within:border-white/30 ${panel ? 'py-2.5 pl-4' : 'py-1.5'}`}>
        <Search className={hero ? 'w-5 h-5 text-gray-400' : 'w-4 h-4 text-gray-300'} />
        <input
          autoFocus={autoFocus}
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
          onFocus={() => { setOpen(true); loadSearchIndex().then(setItems); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); submit(); }
            else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
            else if (e.key === 'Escape') setOpen(false);
          }}
          placeholder={hero ? 'Search subjects, articles, jobs…' : 'Search…'}
          aria-label="Search the site"
          className={hero
            ? 'flex-1 bg-transparent outline-none text-gray-800 dark:text-white placeholder-gray-400 text-base min-w-0'
            : `w-full bg-transparent outline-none ${panel ? 'text-base' : 'text-sm'} text-white placeholder-gray-300 min-w-0`}
        />
        {hero && (
          <button type="button" onClick={submit} className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white text-sm font-semibold hover:opacity-90 transition">Search</button>
        )}
      </div>

      {!inline && open && q.trim().length >= 2 && (
        <div className={`absolute left-0 right-0 ${up ? 'bottom-full mb-2' : 'mt-2'} bg-white dark:bg-[#1e293b] text-gray-800 dark:text-gray-100 rounded-xl shadow-xl border border-gray-200 dark:border-white/10 overflow-hidden z-50`}>
          {results.map((r, i) => (
            <button key={r.u} onMouseDown={(e) => e.preventDefault()} onClick={() => go(r.u)}
              className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 text-sm ${i === active ? 'bg-purple-50 dark:bg-white/10' : 'hover:bg-gray-50 dark:hover:bg-white/5'}`}>
              <span className="truncate">{r.n}{r.x ? <span className="text-gray-400"> · {r.x}</span> : null}</span>
              <span className="text-[10px] uppercase tracking-wide text-[#7c3aed] flex-shrink-0">{SEARCH_LABEL[r.t]}</span>
            </button>
          ))}
          {results.length === 0 && <div className="px-4 py-3 text-sm text-gray-500">No matches yet…</div>}
          <button onMouseDown={(e) => e.preventDefault()} onClick={submit} className="w-full text-left px-4 py-2 text-xs text-[#7c3aed] border-t border-gray-100 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5">
            See all results for “{q.trim()}”
          </button>
        </div>
      )}
    </div>
  );
}
