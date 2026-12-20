import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { filteredRobots } from '../../lib/filterRobots';
import Link from 'next/link';
import SmartImage from '../../components/shared/SmartImage';
import { Briefcase, Building2, Star, MapPin, DollarSign, Calendar, MessageCircle } from 'lucide-react';
import { fetchJobsListData, fetchContentCategoriesPublic, JobSort } from '../../lib/data';
import { JobType } from '../../types';
import { jobStatus, JOB_STATUS_CLASS, JOB_STATUS_LABEL, lastDateShort } from '../../lib/jobExpiry';
import DayPicker from '../../components/shared/DayPicker';
import SearchSortBar from '../../components/shared/SearchSortBar';
import CategoryChips from '../../components/shared/CategoryChips';

const baseMetadata: Metadata = {
  title: 'Jobs — Career Opportunities',
  description: 'Explore open job positions across every subject TestGenius covers. Find your next career opportunity today.',
  alternates: { canonical: '/jobs' },
  openGraph: { title: 'Jobs | TestGenius', url: '/jobs', type: 'website' },
};

const categoryColors = [
  'from-blue-500 to-blue-700', 'from-green-500 to-green-700',
  'from-purple-500 to-purple-700', 'from-orange-500 to-orange-700',
];

const jobTypeBadge: Record<JobType, string> = {
  'full-time':  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
  'part-time':  'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
  'contract':   'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  'remote':     'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400',
  'internship': 'bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-400',
};

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'featured', label: 'Featured First' },
  { value: 'company', label: 'Company A–Z' },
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

export default async function JobsListPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(0, (parseInt(params.page || '1', 10) || 1) - 1); // URL is 1-based: ?page=2 = second page
  if (params.page !== undefined && !(parseInt(params.page, 10) >= 1)) notFound(); // ?page=0 / junk is a real 404, not a copy of page 1
  const search = params.search || '';
  const sort = (params.sort as JobSort) || 'newest';
  const category = params.category || '';
  const [{ jobs, total }, categories] = await Promise.all([
    fetchJobsListData(page, search, sort, category),
    fetchContentCategoriesPublic('jobs'),
  ]);
  const totalPages = Math.ceil(total / 8);
  // A page number past the last page is a real 404 (never an empty 200 page).
  if (page > 0 && page >= totalPages) notFound();

  // JobPosting-per-item list schema — helps these surface correctly for
  // job-search-oriented queries and rich results.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'TestGenius Jobs',
    description: 'Open job positions across every subject TestGenius covers.',
    url: 'https://testgenius.pk/jobs',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: jobs.map((j, idx) => ({ '@type': 'ListItem', position: page * 8 + idx + 1, url: `https://testgenius.pk/jobs/${j.slug}`, name: j.title })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="relative bg-gradient-to-br from-gray-50 via-white to-emerald-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#0a2e1f] py-16 px-4 overflow-hidden border-b border-gray-100 dark:border-gray-800">
        <div className="absolute top-10 right-10 w-72 h-72 bg-emerald-300/20 dark:bg-emerald-500/10 rounded-full blur-3xl animate-blob-2 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative text-center">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium mb-4">
            <Briefcase className="w-3.5 h-3.5" /> Career Opportunities
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">All Jobs</h1>
          <p className="text-gray-600 dark:text-gray-400">{total} job{total !== 1 ? 's' : ''} listed — newest first</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <DayPicker kind="jobs" />
        <SearchSortBar sortOptions={sortOptions} searchPlaceholder="Search jobs by title or company…" trackSearch="jobs" />
        <CategoryChips basePath="/jobs" categories={categories} active={category} search={search} sort={params.sort} />

        {jobs.length === 0 ? (
          <div className="text-center py-16">
            <Briefcase className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              {search ? `No jobs match "${search}".` : 'No jobs posted yet. Check back soon!'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {jobs.map((job, i) => {
                const color = categoryColors[i % categoryColors.length];
                return (
                  <Link prefetch={false}
                    key={job.id}
                    href={`/jobs/${job.slug}`}
                    className="animate-fade-up cursor-pointer group bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl hover:shadow-emerald-900/5 transition-all hover:-translate-y-1.5 block"
                    style={{ animationDelay: `${(i % 8) * 60}ms` }}
                  >
                    <div className={`h-1.5 bg-gradient-to-r ${color}`} />
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        {job.company_logo_url ? (
                          <div className="relative w-11 h-11 bg-gray-50 dark:bg-black/20 rounded-xl p-1.5">
                            <SmartImage src={job.company_logo_url} alt={job.company} fill className="object-contain p-1.5" sizes="44px" />
                          </div>
                        ) : (
                          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
                            <Building2 className="w-5 h-5 text-white" />
                          </div>
                        )}
                        {job.is_featured && (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Featured
                          </span>
                        )}
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize inline-block mb-2 ${jobTypeBadge[job.job_type]}`}>{job.job_type.replace('-', ' ')}</span>
                      {(() => { const st = jobStatus(job.expires_at, job.apply_status); return <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold inline-block mb-2 ml-1.5 ${JOB_STATUS_CLASS[st]}`}>{JOB_STATUS_LABEL[st]}</span>; })()}
                      <h2 className="font-semibold text-sm text-[#1e3a5f] dark:text-white mb-1 line-clamp-2 group-hover:text-[#7c3aed] transition leading-snug">{job.title}</h2>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{job.company}</p>
                      <div className="space-y-1 mb-3">
                        {job.location && <p className="text-[11px] text-gray-400 flex items-center gap-1.5"><MapPin className="w-3 h-3" /> {job.location}</p>}
                        {job.salary_range && <p className="text-[11px] text-gray-400 flex items-center gap-1.5"><DollarSign className="w-3 h-3" /> {job.salary_range}</p>}
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-2.5 border-t border-gray-100 dark:border-gray-700">
                        {/* The last date matters more to a candidate than the posting date. */}
                        <span className="text-gray-400 flex items-center gap-1"><Calendar className="w-3 h-3" />{job.expires_at ? <>Last date: <b className="font-semibold text-gray-500 dark:text-gray-300">{lastDateShort(job.expires_at)}</b></> : `Posted ${new Date(job.published_at || job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}</span>
                        <span className="text-[#7c3aed] font-medium group-hover:underline">View →</span>
                      </div>
                      {!!job.comment_count && (
                        <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-1.5">
                          <MessageCircle className="w-3 h-3" /> {job.comment_count} comment{job.comment_count !== 1 ? 's' : ''}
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
                    href={pageHref('/jobs', i, search, category, sort)}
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
