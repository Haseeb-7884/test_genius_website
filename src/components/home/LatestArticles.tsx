import Link from 'next/link';
import Image from 'next/image';
import { FileText, Calendar } from 'lucide-react';
import { BlogListItem } from '../../types';
import Reveal from './Reveal';

const categoryColors = [
  'from-blue-500 to-blue-700', 'from-green-500 to-green-700', 'from-purple-500 to-purple-700',
];

export default function LatestArticles({ blogs }: { blogs: BlogListItem[] }) {
  return (
    <section id="latest-articles" className="py-16 px-4 bg-gray-50 dark:bg-[#0f172a]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">From Our Blog</span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">Latest Articles</h2>
          <p className="text-gray-600 dark:text-gray-400">Expert guides and tips to help you learn faster</p>
        </Reveal>

        {blogs.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">No articles published yet. Check back soon!</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog, i) => {
                const color = categoryColors[i % categoryColors.length];
                return (
                  <Link key={blog.id} href={`/blog/${blog.slug}`}
                    className="animate-fade-up cursor-pointer group bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl hover:shadow-purple-900/5 transition-all hover:-translate-y-1.5 block"
                    style={{ animationDelay: `${i * 80}ms` }}>
                    {blog.cover_image_url ? (
                      <div className="relative w-full h-44">
                        <Image src={blog.cover_image_url} alt={blog.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="(max-width: 768px) 100vw, 33vw" />
                      </div>
                    ) : (
                      <div className={`h-44 bg-gradient-to-br ${color} flex items-center justify-center`}>
                        <FileText className="w-10 h-10 text-white/50" />
                      </div>
                    )}
                    <div className="p-5">
                      {blog.tags?.[0] && (
                        <span className="text-xs bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] px-2 py-0.5 rounded-full font-medium mb-3 inline-block">{blog.tags[0]}</span>
                      )}
                      <h3 className="font-semibold text-[#1e3a5f] dark:text-white mb-2 line-clamp-2 group-hover:text-[#7c3aed] transition leading-snug">{blog.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">{blog.excerpt}</p>
                      <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-100 dark:border-gray-700">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(blog.published_at || blog.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <span>{blog.read_time_minutes} min read</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="text-center mt-8">
              <Link href="/blog" className="inline-block px-6 py-3 border-2 border-[#7c3aed] text-[#7c3aed] rounded-lg hover:bg-[#7c3aed] hover:text-white transition font-medium">
                View All Articles →
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}