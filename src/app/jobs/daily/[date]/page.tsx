import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Briefcase, Building2, MapPin } from 'lucide-react';
import SmartImage from '../../../../components/shared/SmartImage';
import DayPicker from '../../../../components/shared/DayPicker';
import DayNav from '../../../../components/shared/DayNav';
import ShareButtons from '../../../../components/shared/ShareButtons';
import { fetchJobsByDay } from '../../../../lib/data';
import { jobStatus, JOB_STATUS_CLASS, JOB_STATUS_LABEL } from '../../../../lib/jobExpiry';
import { parseDay, formatDay, todayPKT } from '../../../../lib/dayRange';
import { shareMetadata } from '../../../../lib/shareImage';
import { ldJson, breadcrumbLd, SITE_URL } from '../../../../lib/structuredData';

export const revalidate = 300;
interface Props { params: Promise<{ date: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const day = parseDay((await params).date);
  if (!day) return { title: 'Jobs' };
  const jobs = await fetchJobsByDay(day);
  const label = formatDay(day);
  const title = `Jobs Posted on ${label} | TestGenius`;
  const description = jobs.length
    ? `${jobs.length} job${jobs.length === 1 ? '' : 's'} posted on ${label}: ${jobs.slice(0, 3).map((j) => j.title).join('; ')}${jobs.length > 3 ? ' and more' : ''}.`
    : `Jobs posted on ${label} in Pakistan.`;
  const path = `/jobs/daily/${day}`;
  return {
    title: `Jobs Posted on ${label}`,
    description: description.slice(0, 158),
    alternates: { canonical: path },
    ...(jobs.length === 0 ? { robots: { index: false, follow: true } } : {}),
    ...shareMetadata({ title, description: description.slice(0, 200), path, image: jobs[0]?.company_logo_url }),
  };
}

export default async function JobsDayPage({ params }: Props) {
  const day = parseDay((await params).date);
  if (!day) notFound();
  const jobs = await fetchJobsByDay(day);
  const label = formatDay(day);
  const isToday = day === todayPKT();
  const url = `${SITE_URL}/jobs/daily/${day}`;

  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: `Jobs posted on ${label}`, url,
      mainEntity: { '@type': 'ItemList', itemListElement: jobs.map((j, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/jobs/${j.slug}`, name: j.title })) },
    },
    breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Jobs', path: '/jobs' }, { name: label, path: `/jobs/daily/${day}` }]),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <div className="bg-gradient-to-br from-gray-50 via-white to-emerald-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#0a2e1f] py-12 px-4 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium mb-4">
            <Briefcase className="w-3.5 h-3.5" /> {isToday ? "Today's Jobs" : 'Jobs by Day'}
          </span>
          <h1 className="text-2xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">Jobs Posted on {label}</h1>
          <p className="text-gray-600 dark:text-gray-400">{jobs.length} job{jobs.length === 1 ? '' : 's'} posted this day</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <DayPicker kind="jobs" active={day} />
        <DayNav kind="jobs" day={day} />

        {jobs.length === 0 ? (
          <div className="text-center py-14">
            <Briefcase className="w-14 h-14 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No jobs were posted on {label}.</p>
            <Link prefetch={false} href="/jobs" className="inline-block mt-4 text-[#7c3aed] font-medium hover:underline">See all jobs →</Link>
          </div>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {jobs.map((job) => (
              <li key={job.id}>
                <Link prefetch={false} href={`/jobs/${job.slug}`} className="group flex items-center gap-3 bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 p-3 hover:shadow-lg hover:-translate-y-0.5 transition">
                  {job.company_logo_url ? (
                    <div className="relative w-12 h-12 flex-shrink-0 bg-gray-50 dark:bg-black/20 rounded-lg">
                      <SmartImage src={job.company_logo_url} alt={job.company} fill className="object-contain p-1.5" sizes="48px" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 flex-shrink-0 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center"><Building2 className="w-5 h-5 text-white" /></div>
                  )}
                  <div className="min-w-0 flex-1">
                    {(() => { const st = jobStatus(job.expires_at, job.apply_status); return <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold inline-block mb-1 ${JOB_STATUS_CLASS[st]}`}>{JOB_STATUS_LABEL[st]}</span>; })()}
                    <h2 className="font-semibold text-sm text-[#1e3a5f] dark:text-white group-hover:text-[#7c3aed] transition leading-snug">{job.title}</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{job.company}{job.location ? ` · ` : ''}{job.location && <span className="inline-flex items-center gap-0.5"><MapPin className="w-3 h-3" />{job.location}</span>}</p>
                  </div>
                  <span className="text-xs text-[#7c3aed] font-medium flex-shrink-0">View →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {jobs.length > 0 && (
          <div className="mt-8"><ShareButtons url={url} title={`Jobs posted on ${label} — TestGenius`} /></div>
        )}
      </div>
    </>
  );
}
