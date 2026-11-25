export type SearchItem = { t: 'c' | 's' | 'b' | 'j'; n: string; u: string; x?: string };

export const SEARCH_LABEL: Record<SearchItem['t'], string> = { c: 'Category', s: 'Subject', b: 'Article', j: 'Job' };

let cache: Promise<SearchItem[]> | null = null;

// Downloaded once per visit, on first use.
export function loadSearchIndex(): Promise<SearchItem[]> {
  if (!cache) {
    cache = fetch('/api/search-index')
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => { cache = null; return [] as SearchItem[]; });
  }
  return cache;
}

// Every typed word must appear (in the title, or the company/parent name).
export function searchItems(items: SearchItem[], query: string, limit = 50): SearchItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: { it: SearchItem; s: number }[] = [];
  for (const it of items) {
    const name = it.n.toLowerCase();
    const all = name + ' ' + (it.x || '').toLowerCase();
    if (!words.every((w) => all.includes(w))) continue;
    let s = words.every((w) => name.includes(w)) ? 50 : 0; // matches in the title rank above matches only in the parent/company name
    if (name === words.join(' ')) s += 100;
    if (name.startsWith(words[0])) s += 20;
    if (it.t === 's' || it.t === 'c') s += 10;
    scored.push({ it, s });
  }
  return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.it);
}
