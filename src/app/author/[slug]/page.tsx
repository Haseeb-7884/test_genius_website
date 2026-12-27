import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BadgeCheck, GraduationCap, ShieldCheck, FileCheck2, RefreshCw, Link2, Newspaper, Briefcase, ArrowRight, Mail, ExternalLink } from 'lucide-react';
import { ldJson, breadcrumbLd, SITE_URL } from '../../../lib/structuredData';
import { fetchBlogsListData, fetchJobsListData } from '../../../lib/data';
import { FOUNDER, AUTHOR_SLUG, AUTHOR_PATH } from '../../../lib/author';
import { jobStatus, JOB_STATUS_CLASS, JOB_STATUS_LABEL } from '../../../lib/jobExpiry';

// Author profile (E-E-A-T): who writes and checks TestGenius articles and job posts.
export const revalidate = 3600;

export function generateStaticParams() {
  return [{ slug: AUTHOR_SLUG }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (slug !== AUTHOR_SLUG) return { title: 'Author Not Found' };
  const description = `${FOUNDER.name} is the founder of TestGenius. He writes and reviews its exam-preparation articles and job posts. Qualifications: ${FOUNDER.qualifications.join(', ')}.`;
  return {
    title: `${FOUNDER.name}, Founder & Author`,
    description,
    alternates: { canonical: AUTHOR_PATH },
    openGraph: { title: `${FOUNDER.name} | TestGenius`, description, url: AUTHOR_PATH, type: 'profile', images: FOUNDER.photo ? [{ url: FOUNDER.photo }] : undefined },
  };
}

const PRACTICES = [
  { icon: FileCheck2, title: 'Checked against the official source', text: 'Job posts follow the official advertisement or the department’s own website; dates, posts and fees are copied from there.' },
  { icon: Link2, title: 'Sources shown', text: 'Articles and job posts list where the information came from, so you can verify it yourself.' },
  { icon: RefreshCw, title: 'Updated when things change', text: 'When a date, merit list or result changes, the post is updated, and closed jobs are clearly marked.' },
  { icon: ShieldCheck, title: 'Mistakes fixed quickly', text: 'Reader reports are reviewed and corrections are made as soon as they are confirmed.' },
];

const fmt = (d: string | null | undefined) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Karachi' }) : '');

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== AUTHOR_SLUG) notFound();

  const [blogsRes, jobsRes] = await Promise.all([
    fetchBlogsListData(0, '', 'newest', '').catch(() => ({ blogs: [], total: 0 })),
    fetchJobsListData(0, '', 'newest', '').catch(() => ({ jobs: [], total: 0 })),
  ]);
  const blogs = blogsRes.blogs.slice(0, 6);
  const jobs = jobsRes.jobs.slice(0, 6);

  const url = `${SITE_URL}${AUTHOR_PATH}`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url,
      mainEntity: {
        '@type': 'Person',
        '@id': `${url}#person`,
        name: FOUNDER.name,
        jobTitle: FOUNDER.role,
        url,
        ...(FOUNDER.photo ? { image: `${SITE_URL}${FOUNDER.photo}` } : {}),
        worksFor: { '@type': 'Organization', name: 'TestGenius', url: SITE_URL },
        hasCredential: FOUNDER.qualifications.map((q) => ({ '@type': 'EducationalOccupationalCredential', name: q })),
        ...(FOUNDER.profiles.length ? { sameAs: FOUNDER.profiles.map((p) => p.url) } : {}),
      },
    },
    breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }, { name: FOUNDER.name, path: AUTHOR_PATH }]),
  ];

  const card = 'rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b]';

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />

      {/* Profile header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-[#1e3a5f] via-[#2b2f77] to-[#7c3aed] text-white">
        <div className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col sm:flex-row items-center sm:items-center gap-5 sm:gap-8 text-center sm:text-left">
          {FOUNDER.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={FOUNDER.photo} alt={`${FOUNDER.name}, founder of TestGenius`} width={144} height={144} className="w-28 h-28 sm:w-36 sm:h-36 flex-shrink-0 rounded-full object-cover ring-4 ring-white/30 shadow-xl" />
          ) : (
            <span className="w-28 h-28 sm:w-36 sm:h-36 flex-shrink-0 rounded-full bg-white/15 ring-4 ring-white/30 flex items-center justify-center text-4xl font-bold" aria-hidden="true">MA</span>
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-purple-200">Author</p>
            <h1 className="text-2xl sm:text-4xl font-bold leading-tight mt-1">{FOUNDER.name}</h1>
            <p className="inline-flex items-center gap-1.5 text-sm sm:text-base text-purple-100 mt-2"><BadgeCheck className="w-4 h-4 flex-shrink-0" /> {FOUNDER.role}</p>
            <p className="max-w-2xl text-sm sm:text-base text-purple-100 mt-3 leading-relaxed">
              Writes and reviews TestGenius exam-preparation articles and job posts, so candidates across Pakistan get
              accurate dates, eligibility and test details in one place.
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8 sm:space-y-10">
        {/* About + qualifications */}
        <section className={`${card} p-5 sm:p-7`} aria-labelledby="about-author">
          <h2 id="about-author" className="text-lg sm:text-xl font-bold text-[#1e3a5f] dark:text-white mb-3">About {FOUNDER.name.split(' ')[1] || FOUNDER.name}</h2>
          <div className="space-y-3 text-[15px] sm:text-base leading-relaxed text-gray-700 dark:text-gray-200">
            {FOUNDER.bio.length > 0
              ? FOUNDER.bio.map((p) => <p key={p}>{p}</p>)
              : <p>{FOUNDER.name} founded TestGenius to bring free MCQ practice, clear exam guides and verified job announcements together in one place for Pakistani candidates. Every article and job post published under his name is written or checked by him before it goes live.</p>}
          </div>
          <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-700">
            <p className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-300 mb-3"><GraduationCap className="w-4 h-4 text-[#7c3aed]" /> Qualifications</p>
            <ul className="flex flex-wrap gap-2">
              {FOUNDER.qualifications.map((q) => (
                <li key={q} className="px-3 py-1 rounded-full bg-purple-50 dark:bg-white/10 border border-purple-100 dark:border-white/15 text-xs sm:text-sm font-medium text-[#1e3a5f] dark:text-white">{q}</li>
              ))}
            </ul>
          </div>
          {FOUNDER.profiles.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {FOUNDER.profiles.map((p) => (
                <li key={p.url}><a href={p.url} target="_blank" rel="noopener noreferrer me" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7c3aed] hover:underline">{p.label} <ExternalLink className="w-3.5 h-3.5" /></a></li>
              ))}
            </ul>
          )}
        </section>

        {/* How he works */}
        <section aria-labelledby="how-author-works">
          <h2 id="how-author-works" className="text-lg sm:text-xl font-bold text-[#1e3a5f] dark:text-white mb-4">How content is checked</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PRACTICES.map((p) => (
              <div key={p.title} className={`${card} p-4 sm:p-5 flex gap-3`}>
                <span className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-500/20 text-[#7c3aed] flex items-center justify-center flex-shrink-0"><p.icon className="w-5 h-5" /></span>
                <div className="min-w-0">
                  <h3 className="font-semibold text-[#1e3a5f] dark:text-white text-sm sm:text-base">{p.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mt-1">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-4">
            Full details are in our <Link prefetch={false} href="/editorial-policy" className="text-[#7c3aed] font-medium hover:underline">Editorial Policy</Link>.
            Found a mistake? <Link prefetch={false} href="/contact" className="inline-flex items-center gap-1 text-[#7c3aed] font-medium hover:underline"><Mail className="w-3.5 h-3.5" /> Tell us</Link>.
          </p>
        </section>

        {/* Latest work */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {blogs.length > 0 && (
            <section className={`${card} p-5 sm:p-6 min-w-0`} aria-labelledby="author-articles">
              <h2 id="author-articles" className="flex items-center gap-2 text-base sm:text-lg font-bold text-[#1e3a5f] dark:text-white mb-3"><Newspaper className="w-5 h-5 text-[#7c3aed]" /> Latest articles</h2>
              <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                {blogs.map((b) => (
                  <li key={b.id} className="py-2.5 min-w-0">
                    <Link prefetch={false} href={`/blog/${b.slug}`} className="block text-sm sm:text-[15px] font-medium text-gray-800 dark:text-gray-100 hover:text-[#7c3aed] leading-snug break-words">{b.title}</Link>
                    <span className="text-xs text-gray-400">{fmt(b.published_at || b.created_at)}</span>
                  </li>
                ))}
              </ul>
              <Link prefetch={false} href="/blog" className="inline-flex items-center gap-1 mt-3 text-sm font-semibold text-[#7c3aed] hover:underline">All articles <ArrowRight className="w-4 h-4" /></Link>
            </section>
          )}
          {jobs.length > 0 && (
            <section className={`${card} p-5 sm:p-6 min-w-0`} aria-labelledby="author-jobs">
              <h2 id="author-jobs" className="flex items-center gap-2 text-base sm:text-lg font-bold text-[#1e3a5f] dark:text-white mb-3"><Briefcase className="w-5 h-5 text-[#7c3aed]" /> Latest job posts</h2>
              <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                {jobs.map((j) => {
                  const st = jobStatus(j.expires_at);
                  return (
                    <li key={j.id} className="py-2.5 min-w-0">
                      <Link prefetch={false} href={`/jobs/${j.slug}`} className="block text-sm sm:text-[15px] font-medium text-gray-800 dark:text-gray-100 hover:text-[#7c3aed] leading-snug break-words">{j.title}</Link>
                      <span className="inline-flex items-center gap-2 text-xs text-gray-400">
                        <span className={`px-1.5 py-0.5 rounded-full font-semibold ${JOB_STATUS_CLASS[st]}`}>{JOB_STATUS_LABEL[st]}</span>
                        {fmt(j.published_at || j.created_at)}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <Link prefetch={false} href="/jobs" className="inline-flex items-center gap-1 mt-3 text-sm font-semibold text-[#7c3aed] hover:underline">All jobs <ArrowRight className="w-4 h-4" /></Link>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
