import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, GraduationCap, Award, Brain, Briefcase, FileText, MapPin, Calendar } from 'lucide-react';
import { fetchSubjectDetailData, getServerUser } from '../../../lib/data';
import PortalLink from '../../../components/layout/PortalLink';
import GuestPracticeQuiz from '../../../components/subject/GuestPracticeQuiz';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { subject } = await fetchSubjectDetailData(slug);
  if (!subject) return { title: 'Subject Not Found' };

  return {
    title: `${subject.name} MCQs — Practice & Prepare`,
    description: subject.description || `Practice MCQs and read expert articles about ${subject.name} on TestGenius.`,
    alternates: { canonical: `/subject/${subject.slug}` },
    openGraph: { title: `${subject.name} | TestGenius`, url: `/subject/${subject.slug}`, type: 'website' },
  };
}

export default async function SubjectPage({ params }: Props) {
  const { slug } = await params;
  const [{ subject, parentCategoryName, parentCategorySlug, stats, relatedBlogs, relatedJobs }, user] = await Promise.all([
    fetchSubjectDetailData(slug),
    getServerUser(),
  ]);

  if (!subject) notFound();

  const isLoggedIn = !!user;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Categories', item: 'https://testgenius.pk/categories' },
      ...(subject.parent_id ? [{ '@type': 'ListItem', position: 2, name: parentCategoryName || 'Category', item: `https://testgenius.pk/categories/${parentCategorySlug}` }] : []),
      { '@type': 'ListItem', position: subject.parent_id ? 3 : 2, name: subject.name, item: `https://testgenius.pk/subject/${subject.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="relative bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-16 px-4 overflow-hidden border-b border-gray-100 dark:border-gray-800">
        <div className="absolute top-10 right-10 w-72 h-72 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-blob-1 pointer-events-none" />
        <div className="max-w-4xl mx-auto relative">
          <Link
            href={subject.parent_id && parentCategorySlug ? `/categories/${parentCategorySlug}` : '/categories'}
            className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-[#7c3aed] text-sm mb-4 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {parentCategoryName || 'Categories'}
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">{subject.name}</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{subject.description || `Practice MCQs and read articles about ${subject.name}`}</p>

          <div className="flex items-center gap-2 flex-wrap mb-6">
            {stats.easy > 0 && <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">{stats.easy} Easy</span>}
            {stats.medium > 0 && <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">{stats.medium} Medium</span>}
            {stats.hard > 0 && <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400">{stats.hard} Hard</span>}
            <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-purple-100 text-[#7c3aed] dark:bg-purple-900/40">{stats.total.toLocaleString()} Total MCQs</span>
          </div>

          {/* Timed Quiz Mode + certificate — the upgrade path, not the front
              door. /quiz/[id] lives in the React app, proxied through this
              domain — intentionally still the raw UUID (subject.id), not
              the slug. That route is internal/authenticated and never
              crawled, and the quiz engine needs the real id anyway. */}
          {stats.total === 0 ? (
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 rounded-xl font-medium">
              <Brain className="w-5 h-5" /> No MCQs available yet — check back soon
            </div>
          ) : isLoggedIn ? (
            <PortalLink href={`/quiz/${subject.id}`} className="inline-flex items-center gap-2 px-6 py-3 bg-[#7c3aed] text-white rounded-xl font-semibold hover:bg-[#6d28d9] transition shadow-lg shadow-purple-900/20">
              <Award className="w-5 h-5" /> Take Timed Quiz &amp; Earn Certificate
            </PortalLink>
          ) : (
            <PortalLink href="/login" className="inline-flex items-center gap-2 px-5 py-2.5 border-2 border-[#1e3a5f] dark:border-purple-400 text-[#1e3a5f] dark:text-purple-400 rounded-xl font-semibold hover:bg-[#1e3a5f] hover:text-white dark:hover:bg-purple-400 dark:hover:text-white transition text-sm">
              <GraduationCap className="w-4.5 h-4.5" /> Sign in for a timed quiz &amp; certificate
            </PortalLink>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
        {/* Free, no-signup practice — the actual front door now. Shown to
            everyone (logged in or not); the account/certificate path above
            stays available as the upgrade, not a gate in front of this. */}
        {stats.total > 0 && (
          <section>
            <GuestPracticeQuiz subjectSlug={subject.slug} subjectName={subject.name} />
          </section>
        )}

        {isLoggedIn && relatedJobs.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-4 flex items-center gap-2"><Briefcase className="w-5 h-5" /> Related Jobs</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {relatedJobs.map((job) => (
                <Link key={job.id} href={`/jobs/${job.slug}`} className="group bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 p-4 hover:shadow-lg transition block">
                  <p className="font-medium text-sm text-gray-800 dark:text-gray-200 group-hover:text-[#7c3aed] transition line-clamp-1">{job.title}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">{job.company}{job.location && <><span>·</span><MapPin className="w-3 h-3" />{job.location}</>}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {relatedBlogs.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-1 flex items-center gap-2"><FileText className="w-5 h-5" /> Related Articles</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Read expert content on {subject.name}</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {relatedBlogs.map((blog) => (
                <Link key={blog.id} href={`/blog/${blog.slug}`} className="group bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition block">
                  <div className="p-4">
                    <p className="font-medium text-sm text-gray-800 dark:text-gray-200 group-hover:text-[#7c3aed] transition mb-1.5 line-clamp-1">{blog.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">{blog.excerpt}</p>
                    <span className="text-xs text-gray-400 flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(blog.published_at || blog.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}