import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FileText } from 'lucide-react';
import SmartImage from '../../../../components/shared/SmartImage';
import DayPicker from '../../../../components/shared/DayPicker';
import DayNav from '../../../../components/shared/DayNav';
import ShareButtons from '../../../../components/shared/ShareButtons';
import { fetchBlogsByDay } from '../../../../lib/data';
import { parseDay, formatDay, todayPKT } from '../../../../lib/dayRange';
import { shareMetadata } from '../../../../lib/shareImage';
import { ldJson, breadcrumbLd, SITE_URL } from '../../../../lib/structuredData';

export const revalidate = 3600;
interface Props { params: Promise<{ date: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const day = parseDay((await params).date);
  if (!day) return { title: 'Articles' };
  const posts = await fetchBlogsByDay(day);
  const label = formatDay(day);
  const title = `Articles Published on ${label} | TestGenius`;
  const description = posts.length
    ? `${posts.length} article${posts.length === 1 ? '' : 's'} published on ${label}: ${posts.slice(0, 3).map((p) => p.title).join('; ')}${posts.length > 3 ? ' and more' : ''}.`
    : `Articles published on ${label}.`;
  const path = `/blog/daily/${day}`;
  return {
    title: `Articles Published on ${label}`,
    description: description.slice(0, 158),
    alternates: { canonical: path },
    ...(posts.length === 0 ? { robots: { index: false, follow: true } } : {}),
    ...shareMetadata({ title, description: description.slice(0, 200), path, image: posts[0]?.cover_image_url }),
  };
}

export default async function BlogDayPage({ params }: Props) {
  const day = parseDay((await params).date);
  if (!day) notFound();
  const posts = await fetchBlogsByDay(day);
  const label = formatDay(day);
  const isToday = day === todayPKT();
  const url = `${SITE_URL}/blog/daily/${day}`;

  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: `Articles published on ${label}`, url,
      mainEntity: { '@type': 'ItemList', itemListElement: posts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/blog/${p.slug}`, name: p.title })) },
    },
    breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: label, path: `/blog/daily/${day}` }]),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <div className="bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-12 px-4 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-4">
            <FileText className="w-3.5 h-3.5" /> {isToday ? "Today's Articles" : 'Articles by Day'}
          </span>
          <h1 className="text-2xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">Articles Published on {label}</h1>
          <p className="text-gray-600 dark:text-gray-400">{posts.length} article{posts.length === 1 ? '' : 's'} published this day</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <DayPicker kind="blog" active={day} />
        <DayNav kind="blog" day={day} />

        {posts.length === 0 ? (
          <div className="text-center py-14">
            <FileText className="w-14 h-14 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No articles were published on {label}.</p>
            <Link prefetch={false} href="/blog" className="inline-block mt-4 text-[#7c3aed] font-medium hover:underline">See all articles →</Link>
          </div>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {posts.map((post) => (
              <li key={post.id}>
                <Link prefetch={false} href={`/blog/${post.slug}`} className="group flex items-center gap-3 bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 p-3 hover:shadow-lg hover:-translate-y-0.5 transition">
                  {post.cover_image_url ? (
                    <div className="relative w-20 h-14 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 dark:bg-black/20">
                      <SmartImage src={post.cover_image_url} alt={post.title} fill className="object-cover" sizes="80px" />
                    </div>
                  ) : (
                    <div className="w-20 h-14 flex-shrink-0 rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#1e3a5f] flex items-center justify-center"><FileText className="w-5 h-5 text-white" /></div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold text-sm text-[#1e3a5f] dark:text-white group-hover:text-[#7c3aed] transition leading-snug">{post.title}</h2>
                    {post.excerpt && <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">{post.excerpt}</p>}
                  </div>
                  <span className="text-xs text-[#7c3aed] font-medium flex-shrink-0">Read →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {posts.length > 0 && (
          <div className="mt-8"><ShareButtons url={url} title={`Articles published on ${label} — TestGenius`} /></div>
        )}
      </div>
    </>
  );
}
