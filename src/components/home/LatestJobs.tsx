import Link from 'next/link';
import SmartImage from '../shared/SmartImage';
import { Briefcase, Building2, Star, MapPin, DollarSign, ArrowRight } from 'lucide-react';
import { JobListItem, JobType } from '../../types';
import { playfair } from '../../lib/fonts';
import Reveal from './Reveal';

const categoryColors = [
  'from-blue-500 to-blue-700', 'from-green-500 to-green-700', 'from-purple-500 to-purple-700',
];

// Solid pills, matching the filled-badge treatment used across every other
// section (LatestMCQs difficulty pills, HowItWorks mode badges) — kept the
// real job_type values (full-time/part-time/contract/remote/internship)
// rather than swapping in the Figma mockup's illustrative "Government/
// Provincial/Semi-Govt" labels, since that's a different taxonomy than
// what job postings in the database actually use.
const jobTypeBadge: Record<JobType, string> = {
  'full-time':  'bg-emerald-500 text-white',
  'part-time':  'bg-blue-500 text-white',
  'contract':   'bg-amber-500 text-white',
  'remote':     'bg-violet-500 text-white',
  'internship': 'bg-pink-500 text-white',
};

export default function LatestJobs({ jobs }: { jobs: JobListItem[] }) {
  return (
    <section id="latest-jobs" className="py-16 px-4 bg-white dark:bg-[#1e293b]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="flex flex-wrap items-end justify-between gap-4 mb-12">
          <div>
            <span className="inline-block px-4 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium mb-3">Latest Jobs</span>
            <h2 className={`${playfair.className} text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white`}>Government &amp; competitive posts</h2>
          </div>
          {jobs.length > 0 && (
            <Link prefetch={false} href="/jobs" className="hidden sm:flex items-center gap-1 text-[#7c3aed] font-medium hover:gap-1.5 transition-all">
              All job listings <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </Reveal>

        {jobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">No jobs posted yet. Check back soon!</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job, i) => {
                const color = categoryColors[i % categoryColors.length];
                return (
                  <Link prefetch={false} key={job.id} href={`/jobs/${job.slug}`}
                    className="cursor-pointer group bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1 block">
                    <div className={`h-2 bg-gradient-to-r ${color}`} />
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-4">
                        {job.company_logo_url ? (
                          <div className="relative w-12 h-12 bg-gray-50 dark:bg-black/20 rounded-xl p-1.5">
                            <SmartImage src={job.company_logo_url} alt={job.company} fill className="object-contain p-1.5" sizes="48px" />
                          </div>
                        ) : (
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
                            <Building2 className="w-6 h-6 text-white" />
                          </div>
                        )}
                        {job.is_featured ? (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Featured
                          </span>
                        ) : (
                          // The DB has no application-deadline field for jobs — only
                          // published_at — so this stays honestly labeled "Posted"
                          // rather than copying Figma's illustrative "Deadline:" text,
                          // which would misrepresent a real closing date that doesn't exist.
                          <span className="text-[10px] text-gray-400">
                            Posted {new Date(job.published_at || job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold capitalize inline-block mb-2 ${jobTypeBadge[job.job_type]}`}>
                        {job.job_type.replace('-', ' ')}
                      </span>
                      <h3 className="font-semibold text-[#1e3a5f] dark:text-white mb-1 line-clamp-2 group-hover:text-[#7c3aed] transition">{job.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{job.company}</p>
                      <div className="space-y-1.5 mb-4">
                        {job.location && <p className="text-xs text-gray-400 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {job.location}</p>}
                        {job.salary_range && <p className="text-xs text-gray-400 flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5" /> {job.salary_range}</p>}
                      </div>
                      <div className="flex items-center justify-end text-xs pt-3 border-t border-gray-100 dark:border-gray-700">
                        <span className="text-[#7c3aed] font-medium group-hover:underline">Apply →</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="text-center mt-8 sm:hidden">
              <Link prefetch={false} href="/jobs" className="inline-flex items-center gap-1 text-[#7c3aed] font-medium">
                All job listings <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}