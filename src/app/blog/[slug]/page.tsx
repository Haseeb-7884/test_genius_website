import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Calendar, Clock, ArrowLeft, Brain, Briefcase, FileText, MapPin } from 'lucide-react';
import { fetchBlogBySlugData } from '../../../lib/data';
import ShareButtons from '../../../components/shared/ShareButtons';
import CommentsSection from '../../../components/shared/CommentsSection';
import ContentTracker from '../../../components/shared/ContentTracker';
import PortalLink from '../../../components/layout/PortalLink';
import { PORTAL_LINKS_ENABLED } from '../../../lib/siteConfig';
import { plainText, metaDescription, pageTitle } from '../../../lib/seoText';
import { QuickAnswer, FaqSection } from '../../../components/shared/AnswerBlocks';
import { articleLd, breadcrumbLd, faqLd, ldJson } from '../../../lib/structuredData';

// No cookies()/searchParams dependency on this page, so this is a clean,
// safe ISR win — each article's HTML gets cached per-slug and reused for up
// to 5 minutes instead of re-querying Supabase (blog + related posts +
// related jobs) on every single reader.
export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { blog } = await fetchBlogBySlugData(slug);
  if (!blog) return { title: 'Article Not Found' };

  const seoTitle = plainText(blog.meta_title || blog.title);
  const description = metaDescription(blog.meta_description || blog.excerpt || blog.content);

  return {
    title: pageTitle(seoTitle),
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: seoTitle,
      description,
      url: `/blog/${slug}`,
      type: 'article',
      images: blog.cover_image_url ? [blog.cover_image_url] : undefined,
      publishedTime: blog.published_at || blog.created_at,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const { blog, relatedBlogs, relatedJobs, subcategoryName, category } = await fetchBlogBySlugData(slug);

  if (!blog) notFound();

  const jsonLd = [
    articleLd(blog, metaDescription(blog.meta_description || blog.excerpt || blog.content), category?.name),
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'Articles', path: '/blog' },
      ...(category ? [{ name: category.name, path: `/blog?category=${category.slug}` }] : []),
      { name: blog.title, path: `/blog/${blog.slug}` },
    ]),
    ...(faqLd(blog.faqs) ? [faqLd(blog.faqs)] : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      <ContentTracker kind="blog" id={blog.id} categoryId={blog.content_category_id} />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-[#7c3aed] text-sm mb-6 transition">
          <ArrowLeft className="w-3.5 h-3.5" /> All Articles
        </Link>

        <div className="grid lg:grid-cols-[minmax(0,2.33fr)_minmax(0,1fr)] gap-10">
          {/* Main article */}
          <article className="min-w-0">
            {blog.cover_image_url && (
              <div className="relative w-full h-64 sm:h-80 rounded-2xl overflow-hidden mb-6">
                <Image src={blog.cover_image_url} alt={blog.title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 70vw" priority />
              </div>
            )}

            <div className="flex items-center gap-2 flex-wrap mb-3">
              {category && <Link href={`/blog?category=${category.slug}`} className="text-[11px] px-2.5 py-1 rounded-full bg-[#1e3a5f] text-white font-semibold hover:bg-[#7c3aed] transition">{category.name}</Link>}
              {(blog.tags || []).map((tag) => (
                <span key={tag} className="text-[11px] px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-500/20 text-[#7c3aed] font-semibold">{tag}</span>
              ))}
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-4 leading-tight break-words">{blog.title}</h1>

            <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-8 pb-6 border-b border-gray-100 dark:border-gray-700">
              <span>{blog.author_name || 'TestGenius'}</span>
              <span>·</span>
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(blog.published_at || blog.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              <span>·</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{blog.read_time_minutes} min read</span>
            </div>

            <div className="mb-8">
              <ShareButtons url={`https://testgenius.pk/blog/${slug}`} title={blog.title} />
            </div>

            <QuickAnswer text={blog.quick_answer} />

            {/* Rich-text content authored in the admin editor */}
            <div
              className="prose prose-lg dark:prose-invert max-w-none
                text-gray-800 dark:text-gray-100
                [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mt-6 [&_h1]:mb-3 [&_h1]:text-[#1e3a5f] dark:[&_h1]:text-white
                [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:text-[#1e3a5f] dark:[&_h2]:text-white
                [&_h3]:text-[#1e3a5f] dark:[&_h3]:text-white
                [&_p]:mb-4 [&_p]:leading-relaxed
                [&_strong]:text-gray-900 dark:[&_strong]:text-white
                [&_blockquote]:border-l-4 [&_blockquote]:border-purple-400 [&_blockquote]:pl-4 [&_blockquote]:italic
                [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6
                [&_a]:text-[#7c3aed] [&_a]:underline
                [&_img]:rounded-xl [&_img]:my-4 [&_img]:max-w-full
                min-w-0 break-words"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />

            <FaqSection faqs={blog.faqs} />

            {/* Comments — reserved section, keeps its own overflow guard so
                guest-submitted text can never widen the grid track. Built
                out in the next pass. */}
            <section id="comments" className="min-w-0 overflow-hidden mt-10 pt-8 border-t border-gray-100 dark:border-gray-700">
              <CommentsSection blogId={blog.id} />
            </section>
          </article>

          {/* Sidebar — related MCQs + jobs, matching the original React app's cross-linking */}
          <aside className="space-y-5 lg:sticky lg:top-24 self-start">
            {PORTAL_LINKS_ENABLED && blog.subcategory_id && subcategoryName && (
              <div className="bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] rounded-2xl p-5 text-white">
                <Brain className="w-6 h-6 mb-2" />
                <h3 className="font-bold mb-1">Practice {subcategoryName} MCQs</h3>
                <p className="text-sm text-purple-100 mb-4">Put this article into practice — test your knowledge now.</p>
                <PortalLink href={`/quiz/${blog.subcategory_id}`} className="inline-block w-full text-center py-2.5 bg-white text-[#1e3a5f] rounded-xl font-semibold text-sm hover:bg-gray-100 transition">
                  Attempt MCQs
                </PortalLink>
              </div>
            )}

            {relatedJobs.length > 0 && (
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-bold text-sm text-[#1e3a5f] dark:text-white mb-4 flex items-center gap-2"><Briefcase className="w-4 h-4" /> Latest Jobs</h3>
                <div className="space-y-3">
                  {relatedJobs.map((job) => (
                    <Link key={job.id} href={`/jobs/${job.slug}`} className="block group">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-[#7c3aed] transition line-clamp-1">{job.title}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">{job.company}{job.location && <><span>·</span><MapPin className="w-3 h-3" />{job.location}</>}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {relatedBlogs.length > 0 && (
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-bold text-sm text-[#1e3a5f] dark:text-white mb-4 flex items-center gap-2"><FileText className="w-4 h-4" /> More Articles</h3>
                <div className="space-y-3">
                  {relatedBlogs.map((b) => (
                    <Link key={b.id} href={`/blog/${b.slug}`} className="block group">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-[#7c3aed] transition line-clamp-2">{b.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{b.read_time_minutes} min read</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}