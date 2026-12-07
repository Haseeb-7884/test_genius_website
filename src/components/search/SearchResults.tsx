'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Briefcase, FileText, FolderOpen, Layers, ArrowUpRight, SearchX } from 'lucide-react';
import { loadSearchIndex, searchItems, SEARCH_LABEL, type SearchItem } from '../../lib/siteSearch';
import SiteSearch from './SiteSearch';

const TABS: { key: 'all' | SearchItem['t']; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 's', label: 'Subjects' },
  { key: 'c', label: 'Categories' },
  { key: 'b', label: 'Articles' },
  { key: 'j', label: 'Jobs' },
];
const ICON = { s: BookOpen, c: Layers, b: FileText, j: Briefcase } as const;
const TONE = {
  s: 'bg-purple-100 text-[#7c3aed] dark:bg-purple-900/40',
  c: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300',
  b: 'bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300',
  j: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300',
} as const;
const PAGE = 24;

function Highlight({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'ig');
  return <>{text.split(re).map((p, i) => (i % 2 ? <mark key={i} className="bg-yellow-200/70 dark:bg-yellow-500/30 text-inherit rounded px-0.5">{p}</mark> : p))}</>;
}

export default function SearchResults({ initialQuery, initialResults }: { initialQuery: string; initialResults: SearchItem[] }) {
  const q = initialQuery;
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [tab, setTab] = useState<'all' | SearchItem['t']>('all');
  const [shown, setShown] = useState(PAGE);
  useEffect(() => { loadSearchIndex().then(setItems); }, []);

  // Server-rendered results first; the downloaded index only takes over once it is loaded.
  const all = useMemo(() => (!q ? [] : items ? searchItems(items, q, 500) : initialResults), [items, q, initialResults]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: all.length, s: 0, c: 0, b: 0, j: 0 };
    all.forEach((r) => { c[r.t]++; });
    return c;
  }, [all]);
  const list = tab === 'all' ? all : all.filter((r) => r.t === tab);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h1 className="text-3xl lg:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">Search TestGenius</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">Find subjects, categories, preparation articles and job openings.</p>
        <SiteSearch key={q} variant="hero" inline initialQuery={q} />
      </div>

      {!q ? (
        <p className="text-center text-gray-500 py-10">Type a word above to start searching.</p>
      ) : all.length === 0 && !items ? (
        <p className="text-center text-gray-500 py-10">Searching…</p>
      ) : all.length === 0 ? (
        <div className="text-center py-16">
          <SearchX className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-lg font-medium text-gray-700 dark:text-gray-200">No results for “{q}”</p>
          <p className="text-gray-500 mt-1">Try a shorter or different word, or browse <Link href="/categories" prefetch={false} className="text-[#7c3aed] underline">all categories</Link>.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-gray-200 dark:border-white/10 pb-4">
            {TABS.filter((t) => t.key === 'all' || counts[t.key] > 0).map((t) => (
              <button key={t.key} onClick={() => { setTab(t.key); setShown(PAGE); }}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${tab === t.key ? 'bg-[#1e3a5f] dark:bg-[#7c3aed] text-white' : 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'}`}>
                {t.label} <span className="opacity-70">{counts[t.key]}</span>
              </button>
            ))}
            <span className="ml-auto text-sm text-gray-500 hidden sm:block">{all.length} result{all.length === 1 ? '' : 's'} for “{q}”</span>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, shown).map((r) => {
              const Icon = ICON[r.t] || FolderOpen;
              return (
                <li key={r.u}>
                  <Link prefetch={false} href={r.u} className="group h-full flex items-start gap-3 bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-white/10 rounded-2xl p-4 hover:border-[#7c3aed] hover:shadow-lg hover:-translate-y-0.5 transition">
                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${TONE[r.t]}`}><Icon className="w-5 h-5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2"><Highlight text={r.n} words={words} /></span>
                      <span className="block text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate">{r.x || SEARCH_LABEL[r.t]}</span>
                      <span className="inline-block mt-2 text-[10px] font-semibold uppercase tracking-wide text-[#7c3aed]">{SEARCH_LABEL[r.t]}</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-gray-300 group-hover:text-[#7c3aed] flex-shrink-0 transition" />
                  </Link>
                </li>
              );
            })}
          </ul>

          {list.length > shown && (
            <div className="text-center mt-8">
              <button onClick={() => setShown((n) => n + PAGE)} className="px-6 py-2.5 rounded-full border border-[#7c3aed] text-[#7c3aed] hover:bg-[#7c3aed] hover:text-white transition font-medium">
                Show more ({list.length - shown} left)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
