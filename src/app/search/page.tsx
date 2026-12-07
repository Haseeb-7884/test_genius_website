import type { Metadata } from 'next';
import SearchResults from '../../components/search/SearchResults';
import { getSearchIndex } from '../../lib/serverSearchIndex';
import { searchItems } from '../../lib/siteSearch';

export const metadata: Metadata = {
  title: 'Search | TestGenius',
  robots: { index: false, follow: true },
};

// Results are rendered on the server (in the page HTML), then the browser takes over for live typing.
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q || '').trim().slice(0, 100);
  let initial: ReturnType<typeof searchItems> = [];
  if (q) {
    try { initial = searchItems(await getSearchIndex(), q, 500); } catch { initial = []; }
  }
  return <SearchResults initialQuery={q} initialResults={initial} />;
}
