import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors fetchMyJobApplies() in the portal's src/lib/analyticsDb.ts
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

interface ApplyRow { job_id: string; channel: string; applied_at: string }
interface JobRow {
  id: string; title: string; slug: string; company: string | null;
  company_logo_url: string | null; is_published: boolean;
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const supabase = createAdminClient();
  const { data: applies, error: appliesError } = await supabase
    .from('job_applies')
    .select('job_id, channel, applied_at')
    .eq('user_id', auth.sub)
    .order('applied_at', { ascending: false });

  if (appliesError) {
    console.error('[portal/jobs/my-applies GET] failed:', appliesError);
    return corsJson(req, { error: 'Could not load applications.' }, { status: 500 });
  }
  if (!applies || applies.length === 0) {
    return corsJson(req, { applications: [] });
  }

  const uniqueJobIds = Array.from(new Set((applies as ApplyRow[]).map((a) => a.job_id)));
  const { data: jobs, error: jobsError } = await supabase
    .from('jobs')
    .select('id, title, slug, company, company_logo_url, is_published')
    .in('id', uniqueJobIds);

  if (jobsError || !jobs) {
    console.error('[portal/jobs/my-applies GET] jobs lookup failed:', jobsError);
    return corsJson(req, { error: 'Could not load applications.' }, { status: 500 });
  }

  const jobMap = new Map<string, JobRow>((jobs as JobRow[]).map((j) => [j.id, j]));
  const grouped = new Map<string, {
    jobId: string; jobTitle: string; jobSlug: string; company: string | null;
    companyLogoUrl: string | null; isPublished: boolean; channels: string[]; lastAppliedAt: string;
  }>();

  for (const a of applies as ApplyRow[]) {
    const job = jobMap.get(a.job_id);
    if (!job) continue;
    if (!grouped.has(a.job_id)) {
      grouped.set(a.job_id, {
        jobId: job.id, jobTitle: job.title, jobSlug: job.slug, company: job.company,
        companyLogoUrl: job.company_logo_url, isPublished: job.is_published,
        channels: [], lastAppliedAt: a.applied_at,
      });
    }
    const entry = grouped.get(a.job_id)!;
    if (!entry.channels.includes(a.channel)) entry.channels.push(a.channel);
  }

  const applications = Array.from(grouped.values()).sort(
    (a, b) => new Date(b.lastAppliedAt).getTime() - new Date(a.lastAppliedAt).getTime()
  );
  return corsJson(req, { applications });
}
