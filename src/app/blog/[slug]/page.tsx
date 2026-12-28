import StickySidebar from '../../../components/shared/StickySidebar';
import { mcqName } from '../../../lib/mcqName';
import { readTimeLabel } from '../../../lib/readTime';
import type { Metadata } from 'next';
import Link from 'next/link';
import SmartImage from '../../../components/shared/SmartImage';
import { notFound } from 'next/navigation';
import { Calendar, Clock, ArrowLeft, Brain, Briefcase, FileText, MapPin } from 'lucide-react';
import { fetchBlogBySlugData } from '../../../lib/data';
import ShareButtons from '../../../components/shared/ShareButtons';
import CommentsSection from '../../../components/shared/CommentsSection';
import ContentTracker from '../../../components/shared/ContentTracker';
import PortalLink from '../../../components/layout/PortalLink';
import { PORTAL_LINKS_ENABLED } from '../../../lib/siteConfig';
import { plainText, metaDescription, pageTitle } from '../../../lib/seoText';
import NewsletterForm from '../../../components/shared/NewsletterForm';
import { QuickAnswer, FaqSection } from '../../../components/shared/AnswerBlocks';
import { optimizeContentHtml } from '../../../lib/images';
import { withRealTitles } from '../../../lib/contentLinkTitles';
import { buildToc, promoteLabelHeadings } from '../../../lib/toc';
import { bylineName, DEFAULT_AUTHOR } from '../../../lib/byline';
import { AUTHOR_PATH } from '../../../lib/author';
import { shareMetadata } from '../../../lib/shareImage';
import { articleLd, breadcrumbLd, faqLd, ldJson } from '../../../lib/structuredData';

// No cookies()/searchParams dependency on this page, so this is a clean,
// safe ISR win — each article's HTML gets cached per-slug and reused for up
// to 5 minutes instead of re-querying Supabase (blog + related posts +
// related jobs) on every single reader.
export const revalidate = 120;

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
    ...shareMetadata({ title: seoTitle, description, path: `/blog/${slug}`, image: blog.cover_image_url, type: 'article' }),
    // Per-page setting from the admin ("Hide from Google"); never a default.
    ...(blog.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const { blog, relatedBlogs, relatedJobs, subcategoryName, category } = await fetchBlogBySlugData(slug);

  if (!blog) notFound();

  // Article text, with cards for our own pages and their real titles filled in.
  const { html: contentHtml, items: tocItems } = buildToc(promoteLabelHeadings(await withRealTitles(optimizeContentHtml(blog.content, blog.title))));
  // Admin-entered author; the old default "Admin" shows as the site team.
  const byline = bylineName(blog.author_name);
  // The last-updated date always shows (falls back to the publish date).
  const updated = blog.updated_at || blog.published_at || blog.created_at;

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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <Link prefetch={false} href="/blog" className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-[#7c3aed] text-sm mb-6 transition">
          <ArrowLeft className="w-3.5 h-3.5" /> All Articles
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.33fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)] gap-8 xl:gap-12">
          {/* Main article */}
          <article className="min-w-0">
            {blog.cover_image_url && (
              // Whole image is always shown (no cropping). The 16:9 box is reserved before the image loads,
              // so the text below never jumps (layout shift / CLS), whatever the image's real shape.
              <div className="relative w-full aspect-[1200/675] lg:max-w-[760px] lg:mx-auto rounded-xl sm:rounded-2xl overflow-hidden mb-5 sm:mb-6 bg-gray-100 dark:bg-black/20">
                <SmartImage src={blog.cover_image_url} alt={blog.title} width={1200} height={675} fill className="object-contain" sizes="(max-width: 1024px) 100vw, 760px" priority />
              </div>
            )}

            <div className="flex items-center gap-2 flex-wrap mb-3">
              {category && <Link prefetch={false} href={`/blog?category=${category.slug}`} className="text-[11px] px-2.5 py-1 rounded-full bg-[#1e3a5f] text-white font-semibold hover:bg-[#7c3aed] transition">{category.name}</Link>}
              {(blog.tags || []).map((tag, idx) => (
                <span key={tag} className={`${idx >= 4 ? 'hidden sm:inline-block ' : ''}text-[10px] sm:text-[11px] px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-purple-100 dark:bg-purple-500/20 text-[#7c3aed] font-semibold max-w-full truncate`}>{tag}</span>
              ))}
              {(blog.tags || []).length > 4 && (
                <span className="sm:hidden text-[10px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-white/10 text-gray-500 font-semibold">+{(blog.tags || []).length - 4} more</span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-4 leading-tight break-words">{blog.title}</h1>

            <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-6 sm:mb-8 pb-4 sm:pb-6 border-b border-gray-100 dark:border-gray-700">
              <span>By {byline === DEFAULT_AUTHOR ? <Link prefetch={false} href={AUTHOR_PATH} rel="author" className="font-medium text-[#7c3aed] hover:underline">{byline}</Link> : byline}</span>
              <span>·</span>
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(blog.published_at || blog.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              <span>·</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{readTimeLabel(blog.read_time_minutes)}</span>
              <span>·</span><span>Updated {new Date(updated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>

            <div className="mb-8">
              <ShareButtons url={`https://testgenius.pk/blog/${slug}`} title={blog.title} />
            </div>

            <QuickAnswer text={blog.quick_answer} />

            {/* "On this page": built from the article's H2 / H3 headings (shown when there are 3 or more) */}
            {tocItems.length >= 3 && (
              <nav className="tg-toc" aria-label="On this page">
                <p className="tg-toc-title">On this page</p>
                <ol>
                  {tocItems.map((t) => (
                    <li key={t.id} className={t.level === 3 ? 'tg-toc-sub' : undefined}><a href={`#${t.id}`}>{t.text}</a></li>
                  ))}
                </ol>
              </nav>
            )}

            {/* Rich-text content authored in the admin editor */}
            <div
              className="tg-content prose max-w-none min-w-0 break-words"
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />

            <FaqSection faqs={blog.faqs} />

            <div className="my-8"><NewsletterForm /></div>

            {/* Comments — reserved section, keeps its own overflow guard so
                guest-submitted text can never widen the grid track. Built
                out in the next pass. */}
            <div className="mt-6"><CommentsSection blogId={blog.id} /></div>
          </article>

          {/* Sidebar — related MCQs + jobs, matching the original React app's cross-linking */}
          <StickySidebar className="min-w-0 space-y-5">
            {PORTAL_LINKS_ENABLED && blog.subcategory_id && subcategoryName && (
              <div className="min-w-0 bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] rounded-2xl p-5 text-white">
                <Brain className="w-6 h-6 mb-2" />
                <h3 className="font-bold mb-1 break-words leading-snug">Practice {mcqName(subcategoryName)} MCQs</h3>
                <p className="text-sm text-purple-100 mb-4">Put this article into practice - test your knowledge now.</p>
                <PortalLink href={`/quiz/${blog.subcategory_id}`} className="block w-full text-center px-4 py-3 bg-white text-[#1e3a5f] rounded-xl font-semibold text-sm leading-snug hover:bg-gray-100 transition">
                  Attempt MCQs
                </PortalLink>
              </div>
            )}

            {relatedJobs.length > 0 && (
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-bold text-sm text-[#1e3a5f] dark:text-white mb-4 flex items-center gap-2"><Briefcase className="w-4 h-4" /> Latest Jobs</h3>
                <div className="space-y-3">
                  {relatedJobs.map((job) => (
                    <Link prefetch={false} key={job.id} href={`/jobs/${job.slug}`} className="block group">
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
                    <Link prefetch={false} key={b.id} href={`/blog/${b.slug}`} className="block group">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-[#7c3aed] transition line-clamp-2">{b.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{readTimeLabel(b.read_time_minutes)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </StickySidebar>
        </div>
      </div>
    </>
  );
}