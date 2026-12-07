import type { Metadata } from 'next';
import { readTimeLabel } from '../../lib/readTime';
import { notFound } from 'next/navigation';
import { filteredRobots } from '../../lib/filterRobots';
import Link from 'next/link';
import SmartImage from '../../components/shared/SmartImage';
import { FileText, Calendar, Newspaper, MessageCircle } from 'lucide-react';
import { fetchBlogsListData, fetchContentCategoriesPublic, BlogSort } from '../../lib/data';
import DayPicker from '../../components/shared/DayPicker';
import SearchSortBar from '../../components/shared/SearchSortBar';
import CategoryChips from '../../components/shared/CategoryChips';

const baseMetadata: Metadata = {
  title: 'Blog — Expert Articles & Guides',
  description: 'Read expert guides, tips, and articles to help you learn faster and prepare smarter for your next quiz or certification.',
  alternates: { canonical: '/blog' },
  openGraph: { title: 'Blog | TestGenius', url: '/blog', type: 'website' },
};

const categoryColors = [
  'from-blue-500 to-blue-700', 'from-green-500 to-green-700',
  'from-purple-500 to-purple-700', 'from-orange-500 to-orange-700',
];

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'title', label: 'Title A–Z' },
];

interface Props {
  searchParams: Promise<{ page?: string; search?: string; sort?: string; category?: string }>;
}

// 1-based page numbers; the first page is the clean URL.
function pageHref(base: string, i: number, search: string, category: string, sort: string): string {
  const q: string[] = [];
  if (i > 0) q.push(`page=${i + 1}`);
  if (search) q.push(`search=${encodeURIComponent(search)}`);
  if (category) q.push(`category=${encodeURIComponent(category)}`);
  if (sort !== 'newest') q.push(`sort=${sort}`);
  return q.length ? `${base}?${q.join('&')}` : base;
}

export default async function BlogListPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(0, (parseInt(params.page || '1', 10) || 1) - 1); // URL is 1-based: ?page=2 = second page
  if (params.page !== undefined && !(parseInt(params.page, 10) >= 1)) notFound(); // ?page=0 / junk is a real 404, not a copy of page 1
  const search = params.search || '';
  const sort = (params.sort as BlogSort) || 'newest';
  const category = params.category || '';
  const [{ blogs, total }, categories] = await Promise.all([
    fetchBlogsListData(page, search, sort, category),
    fetchContentCategoriesPublic('articles'),
  ]);
  const totalPages = Math.ceil(total / 8);
  // A page number past the last page is a real 404 (never an empty 200 page).
  if (page > 0 && page >= totalPages) notFound();

  // Helps Google understand this page is a list of articles — can surface
  // as a rich "list" result in search rather than a plain blue link.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'TestGenius Blog',
    description: 'Expert guides and articles for learners.',
    url: 'https://testgenius.pk/blog',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: blogs.map((b, idx) => ({ '@type': 'ListItem', position: page * 8 + idx + 1, url: `https://testgenius.pk/blog/${b.slug}`, name: b.title })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Gradient header band, matching the home page's visual polish */}
      <div className="relative bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-16 px-4 overflow-hidden border-b border-gray-100 dark:border-gray-800">
        <div className="absolute top-10 right-10 w-72 h-72 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-blob-1 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative text-center">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-4">
            <Newspaper className="w-3.5 h-3.5" /> From Our Blog
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">All Articles</h1>
          <p className="text-gray-600 dark:text-gray-400">{total} article{total !== 1 ? 's' : ''} to help you learn faster</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <DayPicker kind="blog" />
        <SearchSortBar sortOptions={sortOptions} searchPlaceholder="Search articles by title or topic…" trackSearch="blogs" />
        <CategoryChips basePath="/blog" categories={categories} active={category} search={search} sort={params.sort} />

        {blogs.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              {search ? `No articles match "${search}".` : 'No articles published yet. Check back soon!'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {blogs.map((blog, i) => {
                const color = categoryColors[i % categoryColors.length];
                return (
                  <Link prefetch={false}
                    key={blog.id}
                    href={`/blog/${blog.slug}`}
                    className="animate-fade-up cursor-pointer group bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl hover:shadow-purple-900/5 transition-all hover:-translate-y-1.5 block"
                    style={{ animationDelay: `${(i % 8) * 60}ms` }}
                  >
                    {blog.cover_image_url ? (
                      <div className="relative w-full h-36">
                        <SmartImage src={blog.cover_image_url} alt={blog.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 25vw" />
                      </div>
                    ) : (
                      <div className={`h-36 bg-gradient-to-br ${color} flex items-center justify-center`}>
                        <FileText className="w-9 h-9 text-white/50" />
                      </div>
                    )}
                    <div className="p-4">
                      {blog.tags?.[0] && (
                        <span className="text-[11px] bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] px-2 py-0.5 rounded-full font-medium mb-2.5 inline-block">{blog.tags[0]}</span>
                      )}
                      <h2 className="font-semibold text-sm text-[#1e3a5f] dark:text-white mb-2 line-clamp-2 group-hover:text-[#7c3aed] transition leading-snug">{blog.title}</h2>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{blog.excerpt}</p>
                      <div className="flex items-center justify-between text-[11px] text-gray-400">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(blog.published_at || blog.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        <span>{readTimeLabel(blog.read_time_minutes)}</span>
                      </div>
                      {!!blog.comment_count && (
                        <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-1.5">
                          <MessageCircle className="w-3 h-3" /> {blog.comment_count} comment{blog.comment_count !== 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                {Array.from({ length: totalPages }, (_, i) => (
                  <Link prefetch={false}
                    key={i}
                    href={pageHref('/blog', i, search, category, sort)}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition ${
                      i === page ? 'bg-[#7c3aed] text-white shadow-lg shadow-purple-900/20' : 'border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    {i + 1}
                  </Link>
                ))}
              </div>
            )}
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
