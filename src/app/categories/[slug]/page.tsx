import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { fetchCategoryDetailData } from '../../../lib/data';
import SearchSortBar from '../../../components/shared/SearchSortBar';
import SubcategoriesGridTable from '../../../components/categories/SubcategoriesGridTable';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ search?: string; sort?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { category } = await fetchCategoryDetailData(slug);
  if (!category) return { title: 'Category Not Found' };

  return {
    title: `${category.name} — Practice MCQs`,
    description: category.description || `Explore subjects and practice MCQs in ${category.name} on TestGenius.`,
    alternates: { canonical: `/categories/${category.slug}` },
    openGraph: { title: `${category.name} | TestGenius`, url: `/categories/${category.slug}`, type: 'website' },
  };
}

const sortOptions = [
  { value: 'name', label: 'Name A–Z' },
  { value: 'mcqs', label: 'Most MCQs' },
];

export default async function CategoryDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const search = (sp.search || '').toLowerCase().trim();
  const sort = sp.sort || 'name';

  const { category, subcategories } = await fetchCategoryDetailData(slug);
  if (!category) notFound();

  const totalMCQs = subcategories.reduce((sum, s) => sum + s.stats.total, 0);

  let filtered = search
    ? subcategories.filter((s) => s.name.toLowerCase().includes(search) || s.description?.toLowerCase().includes(search))
    : subcategories;

  filtered = [...filtered].sort((a, b) =>
    sort === 'mcqs' ? b.stats.total - a.stats.total : a.name.localeCompare(b.name)
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Categories', item: 'https://testgenius.pk/categories' },
      { '@type': 'ListItem', position: 2, name: category.name, item: `https://testgenius.pk/categories/${category.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="relative bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-14 px-4 overflow-hidden border-b border-gray-100 dark:border-gray-800">
        <div className="absolute top-0 right-10 w-64 h-64 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-blob-1 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative">
          <Link href="/categories" className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-[#7c3aed] text-sm mb-4 transition">
            <ArrowLeft className="w-3.5 h-3.5" /> All Categories
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">{category.name}</h1>
          <p className="text-gray-600 dark:text-gray-400">{category.description || `${subcategories.length} subjects, ${totalMCQs.toLocaleString()} MCQs`}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <SearchSortBar sortOptions={sortOptions} searchPlaceholder="Search subjects…" />

        {filtered.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-16">
            {search ? `No subjects match "${search}".` : 'No subjects available in this category yet.'}
          </p>
        ) : (
          <SubcategoriesGridTable rows={filtered} />
        )}
      </div>
    </>
  );
}