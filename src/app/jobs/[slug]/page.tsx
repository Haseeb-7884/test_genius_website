import StickySidebar from '../../../components/shared/StickySidebar';
import { mcqName } from '../../../lib/mcqName';
import { readTimeLabel } from '../../../lib/readTime';
import type { Metadata } from 'next';
import Link from 'next/link';
import SmartImage from '../../../components/shared/SmartImage';
import OfficialAdvertisement from '../../../components/jobs/OfficialAdvertisement';
import { jobStatus, isLongClosed, isThinClosed, JOB_STATUS_CLASS, JOB_STATUS_LABEL } from '../../../lib/jobExpiry';
import { bylineName, DEFAULT_AUTHOR } from '../../../lib/byline';
import { AUTHOR_PATH } from '../../../lib/author';
import { notFound } from 'next/navigation';
import { ArrowLeft, Building2, MapPin, Calendar, ExternalLink, Mail, Phone, MessageCircle, Brain, FileText, Star } from 'lucide-react';
import { fetchJobBySlugData } from '../../../lib/data';
import { JobType } from '../../../types';
import CommentsSection from '../../../components/shared/CommentsSection';
import ContentTracker from '../../../components/shared/ContentTracker';
import { plainText, metaDescription, pageTitle } from '../../../lib/seoText';
import ShareButtons from '../../../components/shared/ShareButtons';
import NewsletterForm from '../../../components/shared/NewsletterForm';
import { QuickAnswer, FaqSection } from '../../../components/shared/AnswerBlocks';
import { optimizeContentHtml } from '../../../lib/images';
import { withRealTitles } from '../../../lib/contentLinkTitles';
import { shareMetadata } from '../../../lib/shareImage';
import { jobPostingLd, breadcrumbLd, faqLd, ldJson } from '../../../lib/structuredData';

// Same reasoning as blog/[slug] — no cookies()/searchParams here, so this
// caches cleanly per-slug for 5 minutes instead of querying Supabase fresh
// on every visitor.
export const revalidate = 120;

interface Props {
  params: Promise<{ slug: string }>;
}

const jobTypeBadge: Record<JobType, string> = {
  'full-time':  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
  'part-time':  'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
  'contract':   'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  'remote':     'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400',
  'internship': 'bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-400',
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { job } = await fetchJobBySlugData(slug);
  if (!job) return { title: 'Job Not Found' };

  // Admin's SEO title wins; otherwise the job title. The company is only
  // appended when it isn't already in the title and the result stays short.
  const base = plainText(job.meta_title || job.title);
  const withCompany = `${base} at ${job.company}`;
  const seoTitle = base.toLowerCase().includes(job.company.toLowerCase().slice(0, 12)) || withCompany.length + 13 > 60 ? base : withCompany;
  const description = metaDescription(job.meta_description || job.description);

  return {
    title: pageTitle(seoTitle),
    description,
    alternates: { canonical: `/jobs/${slug}` },
    ...shareMetadata({ title: seoTitle, description, path: `/jobs/${slug}`, image: job.banner_image_url || job.company_logo_url, type: 'website' }),
    // Per-page setting from the admin ("Hide from Google"), or automatic: the last date is more than
    // 60 days old, or the job is closed with under 300 words of text. The page stays online; only
    // Google search leaves it out.
    ...(job.noindex || isLongClosed(job.expires_at) || isThinClosed(job) ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params;
  const { job, relatedJobs, relatedBlogs, subject, category } = await fetchJobBySlugData(slug);

  if (!job) notFound();
  // The admin's status wins; with "Automatic" the last date decides. It drives the badge and the Apply buttons.
  // Automatic = same rule as the listing cards (closed after the last date, "closing soon" in its last 3 days).
  const status = job.apply_status || jobStatus(job.expires_at);
  const closed = status === 'closed' || status === 'expired';
  const closingSoon = status === 'closing_soon';
  // Quick Answer on a closed job: editors usually wrote it while the job was open ("apply online by …").
  // If the saved text does not already say applications are closed, show a closed answer instead,
  // so an expired job can never tell readers to apply.
  const savedQa = (job.quick_answer || '').trim();
  const qaSaysClosed = /\b(closed|no longer accept\w*|has passed|have ended|expired|was the last date|last date (?:to apply )?was)\b/i.test(savedQa);
  const lastDateText = job.expires_at ? new Date(job.expires_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const quickAnswer = closed && savedQa && !qaSaysClosed
    ? `Applications for this job are closed${lastDateText ? ` - the last date was ${lastDateText}` : ''}. The details below are kept for reference; see our latest jobs for open positions.`
    : savedQa;
  const byline = bylineName(job.author_name);
  // Key facts: only the fields the admin filled in; the last date comes from the date field.
  const FACT_LABELS: [string, string][] = [['posts', 'Total posts'], ['scale', 'Scale / BPS'], ['qualification', 'Qualification'], ['age', 'Age limit'], ['fee', 'Fee'], ['how_to_apply', 'How to apply']];
  const keyFacts: [string, string][] = [
    ...FACT_LABELS.map(([k, label]) => [label, (job.key_facts?.[k] || '').trim()] as [string, string]).filter(([, v]) => v),
    ...(job.expires_at ? [['Last date', new Date(job.expires_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })] as [string, string]] : []),
  ];

  // Job text, with cards for our own pages and their real titles filled in.
  const [descriptionHtml, requirementsHtml] = await Promise.all([
    withRealTitles(optimizeContentHtml(job.description, job.title)),
    withRealTitles(optimizeContentHtml(job.requirements || '', job.title)),
  ]);

  // JobPosting: full address (country), closing date, salary when parseable.
  // Google asks for JobPosting data to be removed once a job has closed, so closed jobs keep only breadcrumb/FAQ.
  const jsonLd = [
    ...(closed ? [] : [jobPostingLd(job, metaDescription(job.meta_description || job.description))]),
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'Jobs', path: '/jobs' },
      ...(category ? [{ name: category.name, path: `/jobs?category=${category.slug}` }] : []),
      { name: job.title, path: `/jobs/${job.slug}` },
    ]),
    ...(faqLd(job.faqs) ? [faqLd(job.faqs)] : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      <ContentTracker kind="job" id={job.id} categoryId={job.content_category_id} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {closed && (
          <div className="mb-6 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
            <b>Applications closed.</b>{job.expires_at ? ` The last date for this job was ${new Date(job.expires_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.` : ''} See our <Link prefetch={false} href="/jobs" className="underline font-medium">latest jobs</Link> for open positions.
          </div>
        )}
        <Link prefetch={false} href="/jobs" className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-[#7c3aed] text-sm mb-6 transition">
          <ArrowLeft className="w-3.5 h-3.5" /> All Jobs
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.33fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)] gap-8 xl:gap-12">
          <article className="min-w-0">
            {job.banner_image_url && (
              // Fixed 1200×630 box: the space is reserved before the image arrives, so nothing below it jumps
              // (layout shift / CLS). object-contain still shows the whole image, whatever its real shape.
              <div className="relative w-full aspect-[1200/630] lg:max-w-[760px] lg:mx-auto rounded-xl sm:rounded-2xl overflow-hidden mb-5 sm:mb-6 bg-gray-100 dark:bg-black/20">
                <SmartImage src={job.banner_image_url} alt={`${job.title} - ${job.company}`} width={1200} height={630} fill className="object-contain" sizes="(max-width: 1024px) 100vw, 760px" priority />
              </div>
            )}
            <div className="bg-white dark:bg-[#1e293b] rounded-xl sm:rounded-2xl border border-gray-100 dark:border-gray-700 p-4 sm:p-8 mb-6">
              <div className="flex items-start gap-3 sm:gap-4 mb-4 sm:mb-5">
                {job.company_logo_url ? (
                  <div className="relative w-12 h-12 sm:w-16 sm:h-16 bg-gray-50 dark:bg-black/20 rounded-xl sm:rounded-2xl p-2 flex-shrink-0">
                    <SmartImage src={job.company_logo_url} alt={job.company} fill className="object-contain p-2" sizes="64px" />
                  </div>
                ) : (
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  {job.is_featured && (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full w-fit mb-2">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Featured
                    </span>
                  )}
                  <h1 className="text-lg sm:text-3xl font-bold text-[#1e3a5f] dark:text-white leading-snug sm:leading-tight break-words">{job.title}</h1>
                  <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-1 break-words">{job.company}</p>
                </div>
              </div>

              <div className="flex items-center gap-x-2 gap-y-2 sm:gap-3 flex-wrap mb-5 sm:mb-6">
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1.5 ${closed ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300' : closingSoon ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${closed ? 'bg-red-500' : closingSoon ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                  {closed ? 'Applications closed' : closingSoon ? 'Closing soon' : 'Accepting applications'}
                </span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize ${jobTypeBadge[job.job_type]}`}>{job.job_type.replace('-', ' ')}</span>
                {category && <Link prefetch={false} href={`/jobs?category=${category.slug}`} className="text-xs px-2.5 py-1 rounded-full font-semibold bg-purple-100 dark:bg-purple-500/20 text-[#7c3aed] hover:underline">{category.name}</Link>}
                {job.location && <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>}
                {job.salary_range && <span className="text-xs text-gray-500 dark:text-gray-400">Salary: {job.salary_range}</span>}
                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Posted {new Date(job.published_at || job.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' })}{job.updated_at && new Date(job.updated_at).getTime() - new Date(job.published_at || job.created_at).getTime() > 86400000 ? ` · Updated ${new Date(job.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' })}` : ''}</span>
              </div>

              {byline && <p className="text-sm text-gray-500 dark:text-gray-400 -mt-3 mb-4">By {byline === DEFAULT_AUTHOR ? <Link prefetch={false} href={AUTHOR_PATH} rel="author" className="font-medium text-[#7c3aed] hover:underline">{byline}</Link> : byline}</p>}

              <div className="mb-5"><ShareButtons url={`https://testgenius.pk/jobs/${slug}`} title={job.title} /></div>

              <QuickAnswer text={quickAnswer} />

              {keyFacts.length > 0 && (
                <section aria-label="Key facts" className="mb-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-white/[0.03] p-4 sm:p-5">
                  <h2 className="text-sm font-bold text-[#1e3a5f] dark:text-white mb-3">Key facts</h2>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                    {keyFacts.map(([label, value]) => (
                      <div key={label} className="min-w-0">
                        <dt className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</dt>
                        <dd className="text-sm text-gray-800 dark:text-gray-200 break-words">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {/* Data-driven link to the related practice subject (set in the admin: "Related practice subject"). */}
              {subject && (
                <Link prefetch={false}
                  href={`/subject/${subject.slug}`}
                  className="group flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-6 rounded-2xl bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] p-4 sm:p-5 text-white hover:shadow-xl hover:shadow-purple-900/20 transition"
                >
                  <span className="hidden sm:flex flex-shrink-0 w-11 h-11 rounded-xl bg-white/15 items-center justify-center"><Brain className="w-6 h-6" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-base sm:text-lg leading-snug">
                      Practise {subject.total > 0 ? `${subject.total.toLocaleString()} free ` : 'free '}{mcqName(subject.name)} MCQs now
                    </span>
                    <span className="block text-sm text-purple-100">Prepare for this job with instant answers, no signup needed.</span>
                  </span>
                  <span className="flex-shrink-0 text-sm font-semibold bg-white text-[#1e3a5f] px-3 py-2 sm:py-1.5 rounded-lg group-hover:bg-gray-100 transition text-center">Start →</span>
                </Link>
              )}

              <div
                className="tg-content prose max-w-none min-w-0 break-words"
                dangerouslySetInnerHTML={{ __html: descriptionHtml }}
              />

              {job.requirements && job.requirements.replace(/<[^>]*>|&nbsp;/g, ' ').trim() !== '' && (
                <>
                  <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white mt-6 mb-2">Requirements</h2>
                  <div className="tg-content prose max-w-none min-w-0 break-words" dangerouslySetInnerHTML={{ __html: requirementsHtml }} />
                </>
              )}

              <OfficialAdvertisement url={job.attachment_url} name={job.attachment_name} title={job.title} />

              {!closed && (
              <div className="flex items-center gap-3 flex-wrap pt-6 mt-6 border-t border-gray-100 dark:border-gray-700">
                {job.apply_url && (
                  <a data-apply="url" href={job.apply_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-6 py-3 bg-[#7c3aed] text-white rounded-xl font-semibold hover:bg-[#6d28d9] transition">
                    Apply Now <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                {job.apply_email && (
                  <a data-apply="email" href={`mailto:${job.apply_email}?subject=Application for ${encodeURIComponent(job.title)}`} className="flex items-center gap-2 px-5 py-3 border-2 border-[#1e3a5f] dark:border-purple-400 text-[#1e3a5f] dark:text-purple-400 rounded-xl font-medium hover:bg-[#1e3a5f] hover:text-white transition">
                    <Mail className="w-4 h-4" /> Email
                  </a>
                )}
                {job.apply_phone && (
                  <a data-apply="phone" href={`tel:${job.apply_phone}`} className="flex items-center gap-2 px-5 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-100 dark:hover:bg-white/5 transition">
                    <Phone className="w-4 h-4" /> {job.apply_phone}
                  </a>
                )}
                {job.apply_whatsapp && (
                  <a data-apply="whatsapp" href={`https://wa.me/${job.apply_whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-5 py-3 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-600 transition">
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </a>
                )}
              </div>
              )}
            </div>

            <div className="mb-6"><FaqSection faqs={job.faqs} /></div>

            <div className="mb-6"><NewsletterForm /></div>

            {/* Comments — reserved section in its own card so it never
                crowds the job details above. Overflow-guarded for
                guest-submitted text; built out in the next pass. */}
            <div className="mt-6"><CommentsSection jobId={job.id} /></div>
          </article>

          <StickySidebar className="min-w-0 space-y-5">
            {subject && (
              <div className="min-w-0 bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] rounded-2xl p-5 text-white">
                <Brain className="w-6 h-6 mb-2" />
                <h3 className="font-bold mb-1 break-words leading-snug">Prepare with {mcqName(subject.name)} MCQs</h3>
                <p className="text-sm text-purple-100 mb-4">Sharpen your skills before you apply.</p>
                <Link prefetch={false} href={`/subject/${subject.slug}`} className="block w-full text-center px-4 py-3 bg-white text-[#1e3a5f] rounded-xl font-semibold text-sm leading-snug break-words hover:bg-gray-100 transition">
                  Practise {mcqName(subject.name)} MCQs
                </Link>
              </div>
            )}

            {relatedBlogs.length > 0 && (
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-bold text-sm text-[#1e3a5f] dark:text-white mb-4 flex items-center gap-2"><FileText className="w-4 h-4" /> Latest Articles</h3>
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

            {relatedJobs.length > 0 && (
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-bold text-sm text-[#1e3a5f] dark:text-white mb-4 flex items-center gap-2"><Building2 className="w-4 h-4" /> More Jobs</h3>
                <div className="space-y-3">
                  {relatedJobs.map((j) => (
                    <Link prefetch={false} key={j.id} href={`/jobs/${j.slug}`} className="block group">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-[#7c3aed] transition line-clamp-1">{j.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5">
                        {/* A closed job in this list must never look open. */}
                        {jobStatus(j.expires_at, j.apply_status) === 'closed' && <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${JOB_STATUS_CLASS.closed}`}>{JOB_STATUS_LABEL.closed}</span>}
                        <span className="truncate">{j.company}</span>
                      </p>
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