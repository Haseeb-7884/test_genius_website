import type { Metadata } from 'next';
import { Suspense } from 'react';
import SearchResults from '../../components/search/SearchResults';

export const metadata: Metadata = {
  title: 'Search | TestGenius',
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchResults />
    </Suspense>
  );
}
