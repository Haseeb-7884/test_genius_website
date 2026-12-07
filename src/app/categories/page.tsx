import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { filteredRobots } from '../../lib/filterRobots';
import { Layers } from 'lucide-react';
import { fetchAllCategoriesData } from '../../lib/data';
import SearchSortBar from '../../components/shared/SearchSortBar';
import Pagination from '../../components/shared/Pagination';
import CategoriesGridTable from '../../components/categories/CategoriesGridTable';

// Re-generate at most every 5 minutes so MCQ counts and FAQ text never go stale.
export const revalidate = 60;

const baseMetadata: Metadata = {
  title: 'Browse All Categories',
  description: 'Explore every quiz category on TestGenius — organized by subject, with thousands of MCQs to practice across every topic.',
  alternates: { canonical: '/categories' },
  openGraph: { title: 'Browse All Categories | TestGenius', url: '/categories', type: 'website' },
};

const categoryColors = [
  'from-blue-500 to-blue-700', 'from-green-500 to-green-700', 'from-purple-500 to-purple-700',
  'from-orange-500 to-orange-700', 'from-red-500 to-red-700', 'from-indigo-500 to-indigo-700',
  'from-pink-500 to-pink-700', 'from-teal-500 to-teal-700',
];

const sortOptions = [
  { value: 'name', label: 'Name A–Z' },
  { value: 'mcqs', label: 'Most MCQs' },
];

interface Props {
  searchParams: Promise<{ search?: string; sort?: string; page?: string }>;
}

export default async function CategoriesPage({ searchParams }: Props) {
  const params = await searchParams;
  const search = (params.search || '').toLowerCase().trim();
  const sort = params.sort || 'name';
  const PAGE_SIZE = 24;
  const page = Math.max(0, (parseInt(params.page || '1', 10) || 1) - 1); // URL is 1-based: ?page=2 = second page
  if (params.page !== undefined && !(parseInt(params.page, 10) >= 1)) notFound(); // ?page=0 / junk is a real 404, not a copy of page 1

  const { categoryTree, poolStats } = await fetchAllCategoriesData();
  const totalMCQs = poolStats.reduce((s, c) => s + c.totalQuestions, 0);

  const mcqCountForCategory = (categoryId: string) =>
    poolStats.filter((s) => s.categoryId === categoryId).reduce((sum, s) => sum + s.totalQuestions, 0);

  let filtered = search
    ? categoryTree.filter((cat) => cat.name.toLowerCase().includes(search) || cat.description?.toLowerCase().includes(search))
    : categoryTree;

  filtered = [...filtered].sort((a, b) =>
    sort === 'mcqs' ? mcqCountForCategory(b.id) - mcqCountForCategory(a.id) : a.name.localeCompare(b.name)
  );

  // Subjects with no MCQs are not listed on the category page, so the card's subject count only counts the listed ones.
  const withMcqs = new Set(poolStats.filter((p) => p.totalQuestions > 0).map((p) => p.subcategoryId));
  const rows = filtered.map((cat, i) => ({
    cat,
    subjectCount: cat.children.filter((c) => withMcqs.has(c.id)).length,
    count: mcqCountForCategory(cat.id),
    color: categoryColors[i % categoryColors.length],
  }));

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  // A page number past the end is a real 404 (never a copy of the last page).
  if (page > totalPages - 1) notFound();
  const safePage = page;
  const pageRows = rows.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'TestGenius Categories',
    description: 'All quiz categories available on TestGenius.',
    url: 'https://testgenius.pk/categories',
    hasPart: categoryTree.map((cat) => ({
      '@type': 'Thing', name: cat.name, url: `https://testgenius.pk/categories/${cat.slug}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="relative bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-16 px-4 overflow-hidden border-b border-gray-100 dark:border-gray-800">
        <div className="absolute top-10 right-10 w-72 h-72 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-blob-1 pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-60 h-60 bg-blue-300/15 dark:bg-blue-500/10 rounded-full blur-3xl animate-blob-2 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative text-center">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-4">
            <Layers className="w-3.5 h-3.5" /> All Subjects
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">Explore All Categories</h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto">Browse every subject on TestGenius — practice MCQs and read expert articles for each topic</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <SearchSortBar sortOptions={sortOptions} searchPlaceholder="Search categories…" />

        {rows.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-16">
            {search ? `No categories match "${search}".` : 'No categories available yet.'}
          </p>
        ) : (
          <>
            <p className="text-sm text-gray-400 mb-2">{totalMCQs.toLocaleString()} total MCQs across {rows.length} categories</p>
            <CategoriesGridTable rows={pageRows} />
            <Pagination basePath="/categories" page={safePage} totalPages={totalPages} params={{ search: params.search, sort: params.sort }} />
          </>
        )}
      </div>
    </>
  );
}

// Filtered/searched versions of this list are noindex (see lib/filterRobots.ts).
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const robots = filteredRobots(sp);
  // Each page of the list is its own canonical page (page 1 is the clean URL).
  const n = parseInt(sp.page || '1', 10) || 1;
  const meta: Metadata = n > 1 ? { ...baseMetadata, alternates: { canonical: `${(baseMetadata.alternates?.canonical as string)}?page=${n}` } } : baseMetadata;
  return robots ? { ...meta, robots } : meta;
}
