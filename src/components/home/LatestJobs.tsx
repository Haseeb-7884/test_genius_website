import Link from 'next/link';
import Image from 'next/image';
import { Briefcase, Building2, Star, MapPin, DollarSign, Calendar } from 'lucide-react';
import { JobListItem, JobType } from '../../types';
import Reveal from './Reveal';

const categoryColors = [
  'from-blue-500 to-blue-700', 'from-green-500 to-green-700', 'from-purple-500 to-purple-700',
];

const jobTypeBadge: Record<JobType, string> = {
  'full-time':  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
  'part-time':  'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
  'contract':   'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  'remote':     'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400',
  'internship': 'bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-400',
};

export default function LatestJobs({ jobs }: { jobs: JobListItem[] }) {
  return (
    <section id="latest-jobs" className="py-16 px-4 bg-white dark:bg-[#1e293b]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium mb-3">Career Opportunities</span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">Latest Jobs</h2>
          <p className="text-gray-600 dark:text-gray-400">Explore open positions across every subject we cover</p>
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
                  <Link key={job.id} href={`/jobs/${job.slug}`}
                    className="cursor-pointer group bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1 block">
                    <div className={`h-2 bg-gradient-to-r ${color}`} />
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-4">
                        {job.company_logo_url ? (
                          <div className="relative w-12 h-12 bg-gray-50 dark:bg-black/20 rounded-xl p-1.5">
                            <Image src={job.company_logo_url} alt={job.company} fill className="object-contain p-1.5" sizes="48px" />
                          </div>
                        ) : (
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
                            <Building2 className="w-6 h-6 text-white" />
                          </div>
                        )}
                        {job.is_featured && (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Featured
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
                      <div className="flex items-center justify-between text-xs pt-3 border-t border-gray-100 dark:border-gray-700">
                        <span className="text-gray-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(job.published_at || job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <span className="text-[#7c3aed] font-medium group-hover:underline">View Job →</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="text-center mt-8">
              <Link href="/jobs" className="inline-block px-6 py-3 border-2 border-[#7c3aed] text-[#7c3aed] rounded-lg hover:bg-[#7c3aed] hover:text-white transition font-medium">
                View All Jobs →
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}