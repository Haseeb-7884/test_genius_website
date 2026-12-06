// Local, dependency-free data fetchers for the website's Geni assistant.
//
// These used to be called by Groq as "tools" (the model decided when to
// call them). Now they're called directly by the deterministic intent
// matcher in geniIntents.ts — same Supabase queries, same source of truth,
// only the caller changed. No external AI provider is involved anywhere in
// this file; the only network dependency is Supabase, which the rest of
// this app already depends on regardless.
import { notExpiredFilter } from './jobExpiry';
import { createClient } from './supabase/public';
import { fetchAllCategoriesData, sanitizeSearchTerm } from './data';
import { memoCached } from './memoryCache';

export interface PlatformStats {
  totalMcqQuestions: number;
  registeredStudents: number;
  certificatesIssued: number;
  averagePassRatePercent: number;
  totalJobs: number;
  totalBlogs: number;
}

// Extended with totalJobs/totalBlogs (the old Groq-based tool never tracked
// these as their own stat — "how many jobs do you have" used to get
// answered loosely by the model describing a jobs list). A deterministic
// system needs an exact number for anything it claims, so these are now
// real counted queries, not an approximation.
// Answers are rebuilt from the database at most once every 5 minutes (shared by all visitors), so Geni stays
// current as content is added without a database hit per chat message.
export function getPlatformStats(): Promise<PlatformStats> {
  return memoCached('geni-stats', 5 * 60 * 1000, loadPlatformStats);
}

async function loadPlatformStats(): Promise<PlatformStats> {
  const supabase = await createClient();
  const [mcqResult, studentsResult, certificatesResult, attemptsResult, passedResult, jobsResult, blogsResult] = await Promise.all([
    // Excludes the hidden 'expert' tier — this must mean the same
    // public-facing total as everywhere else this number is shown.
    // Same source as the home/categories pages (per-subject pool stats), so Geni and the site always agree.
    fetchAllCategoriesData().then((r) => ({ count: r.poolStats.reduce((n, p) => n + (p.totalQuestions || 0), 0) })),
    supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('certificates').select('id', { count: 'exact', head: true }),
    supabase.from('attempts').select('id', { count: 'exact', head: true }),
    supabase.from('attempts').select('id', { count: 'exact', head: true }).eq('passed', true),
    supabase.from('jobs').select('id', { count: 'exact', head: true }).eq('is_published', true).or(notExpiredFilter()),
    supabase.from('blogs').select('id', { count: 'exact', head: true }).eq('is_published', true),
  ]);

  const attemptsTotal = attemptsResult.count || 0;
  const averagePassRatePercent = attemptsTotal > 0
    ? Math.round(((passedResult.count || 0) / attemptsTotal) * 100)
    : 0;

  return {
    totalMcqQuestions: mcqResult.count || 0,
    registeredStudents: studentsResult.count || 0,
    certificatesIssued: certificatesResult.count || 0,
    averagePassRatePercent,
    totalJobs: jobsResult.count || 0,
    totalBlogs: blogsResult.count || 0,
  };
}

export interface CategorySummary {
  id: string;
  slug: string;
  name: string;
  subcategories: { id: string; slug: string; name: string; totalMCQs: number }[];
}

// Real slugs included (the old tool-based version only returned names) so
// the local matcher can hand back a real, working, SEO-friendly link —
// /categories/[slug] or /subject/[slug] — instead of just a name with
// nothing to click.
export async function listCategories(): Promise<CategorySummary[]> {
  const { categoryTree, poolStats } = await fetchAllCategoriesData();
  const statsBySubId = new Map(poolStats.map((s) => [s.subcategoryId, s]));

  return categoryTree.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    subcategories: cat.children.map((sub) => ({
      id: sub.id,
      slug: sub.slug,
      name: sub.name,
      totalMCQs: statsBySubId.get(sub.id)?.totalQuestions || 0,
    })),
  }));
}

export interface JobResult {
  title: string;
  company: string | null;
  location: string | null;
  type: string | null;
  salaryRange: string | null;
  url: string;
}

export async function searchJobs(query: string): Promise<JobResult[]> {
  const safe = sanitizeSearchTerm(query || '');
  if (!safe) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('jobs')
    .select('title, slug, company, location, job_type, salary_range')
    .eq('is_published', true)
    .or(notExpiredFilter())
    .or(`title.ilike.%${safe}%,company.ilike.%${safe}%`)
    .limit(5);
  if (error) { console.error('[Geni searchJobs] query failed:', error); return []; }
  return (data || []).map((j) => ({
    title: j.title, company: j.company, location: j.location, type: j.job_type,
    salaryRange: j.salary_range, url: `/jobs/${j.slug}`,
  }));
}

export interface BlogResult {
  title: string;
  excerpt: string | null;
  url: string;
}

export async function searchBlogs(query: string): Promise<BlogResult[]> {
  const safe = sanitizeSearchTerm(query || '');
  if (!safe) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('blogs')
    .select('title, slug, excerpt')
    .eq('is_published', true)
    .ilike('title', `%${safe}%`)
    .limit(5);
  if (error) { console.error('[Geni searchBlogs] query failed:', error); return []; }
  return (data || []).map((b) => ({ title: b.title, excerpt: b.excerpt, url: `/blog/${b.slug}` }));
}

// ── Function 2: latest job / blog / category ───────────────────────────────
export interface LatestJobUpdate { title: string; company: string | null; url: string; }
export interface LatestBlogUpdate { title: string; url: string; }
export interface LatestCategoryUpdate { name: string; parentName: string | null; url: string; }

export interface LatestUpdates {
  latestJob: LatestJobUpdate | null;
  latestBlog: LatestBlogUpdate | null;
  latestCategory: LatestCategoryUpdate | null;
}

// Categories/subjects don't have their own "published" flag the way jobs
// and blogs do — they're structural, not content posts — but they do carry
// created_at, so "any new category/subject added" is still a real,
// answerable question. A subcategory's real page is /subject/[id] (the
// actual MCQ practice page — matches sitemap.ts's own priority reasoning
// for why subject pages outrank plain category pages); a top-level
// category's real page is /categories/[id].
export function getLatestUpdates(): Promise<LatestUpdates> {
  return memoCached('geni-latest', 3 * 60 * 1000, loadLatestUpdates);
}

async function loadLatestUpdates(): Promise<LatestUpdates> {
  const supabase = await createClient();
  const [jobResult, blogResult, categoryResult] = await Promise.all([
    supabase.from('jobs').select('title, slug, company, published_at, created_at')
      .eq('is_published', true).or(notExpiredFilter()).order('published_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('blogs').select('title, slug, published_at, created_at')
      .eq('is_published', true).order('published_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('categories').select('id, name, slug, parent_id, created_at')
      .or('is_hidden.is.null,is_hidden.eq.false').order('created_at', { ascending: false }).limit(1).maybeSingle(),
  ]);

  const job = jobResult.data;
  const blog = blogResult.data;
  const category = categoryResult.data;

  let latestCategory: LatestCategoryUpdate | null = null;
  if (category) {
    let parentName: string | null = null;
    let url = `/categories/${category.slug}`;
    if (category.parent_id) {
      const { data: parent } = await supabase.from('categories').select('name').eq('id', category.parent_id).maybeSingle();
      parentName = parent?.name || null;
      url = `/subject/${category.slug}`;
    }
    latestCategory = { name: category.name, parentName, url };
  }

  return {
    latestJob: job ? { title: job.title, company: job.company, url: `/jobs/${job.slug}` } : null,
    latestBlog: blog ? { title: blog.title, url: `/blog/${blog.slug}` } : null,
    latestCategory,
  };
}
