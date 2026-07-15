import { createClient } from './supabase/server';
import {
  CategoryWithChildren, SubcategoryPoolStats, BlogListItem, JobListItem, HomePageData,
} from '../types';

// ── All the data the home page needs, fetched server-side in parallel ────────
// This replaces the old useEffect + Promise.all pattern entirely — by the
// time this function returns, the data is ready to render into HTML on the
// server. No loading spinner needed for the initial page load; the HTML
// that reaches the browser already has real content in it.
export async function fetchHomePageData(): Promise<HomePageData> {
  const supabase = await createClient();

  const [
    categoriesResult,
    studentsResult,
    certificatesResult,
    attemptsResult,
    questionsResult,
    blogsResult,
    jobsResult,
  ] = await Promise.all([
    supabase.from('categories').select('id, name, description, parent_id'),
    supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('certificates').select('id', { count: 'exact', head: true }),
    supabase.from('attempts').select('passed'),
    supabase.from('questions').select('category_id, subcategory_id, difficulty').range(0, 999999),
    supabase.from('blogs').select('id, title, slug, excerpt, cover_image_url, tags, read_time_minutes, published_at, created_at')
      .eq('is_published', true).order('published_at', { ascending: false }).limit(3),
    supabase.from('jobs').select('id, title, slug, company, company_logo_url, location, job_type, salary_range, is_featured, published_at, created_at')
      .eq('is_published', true).order('published_at', { ascending: false }).limit(3),
  ]);

  // Surface any Supabase errors in the server terminal instead of silently
  // falling back to empty data — this is what actually tells us WHY
  // categories/blogs/jobs might be showing nothing.
  const namedResults: [string, { error: unknown } ][] = [
    ['categories', categoriesResult], ['students', studentsResult],
    ['certificates', certificatesResult], ['attempts', attemptsResult],
    ['questions', questionsResult], ['blogs', blogsResult], ['jobs', jobsResult],
  ];
  for (const [name, result] of namedResults) {
    if (result.error) console.error(`[fetchHomePageData] "${name}" query failed:`, result.error);
  }

  // ── Build category tree (parents + children) ──────────────────────────────
  const allCategories = categoriesResult.data || [];
  const parents = allCategories.filter((c) => !c.parent_id);
  const categoryTree: CategoryWithChildren[] = parents.map((parent) => ({
    ...parent,
    children: allCategories.filter((c) => c.parent_id === parent.id),
  }));

  // ── Build pool stats (MCQ counts per subcategory) from raw questions ──────
  const questions = questionsResult.data || [];
  const statsMap: Record<string, SubcategoryPoolStats> = {};
  for (const q of questions) {
    if (!q.subcategory_id || !q.category_id) continue;
    if (!statsMap[q.subcategory_id]) {
      const sub = allCategories.find((c) => c.id === q.subcategory_id);
      const cat = allCategories.find((c) => c.id === q.category_id);
      statsMap[q.subcategory_id] = {
        subcategoryId: q.subcategory_id,
        subcategoryName: sub?.name || 'Unknown',
        categoryId: q.category_id,
        categoryName: cat?.name || 'Unknown',
        totalQuestions: 0, easyCount: 0, mediumCount: 0, hardCount: 0,
      };
    }
    const entry = statsMap[q.subcategory_id];
    entry.totalQuestions++;
    if (q.difficulty === 'easy') entry.easyCount++;
    else if (q.difficulty === 'medium') entry.mediumCount++;
    else if (q.difficulty === 'hard') entry.hardCount++;
  }
  const poolStats = Object.values(statsMap);

  // ── Pass rate ──────────────────────────────────────────────────────────────
  const attempts = attemptsResult.data || [];
  const avgPassRate = attempts.length > 0
    ? Math.round((attempts.filter((a) => a.passed).length / attempts.length) * 100)
    : 0;

  return {
    categoryTree,
    poolStats,
    latestBlogs: (blogsResult.data || []) as BlogListItem[],
    latestJobs: (jobsResult.data || []) as JobListItem[],
    usersCount: studentsResult.count || 0,
    certificatesCount: certificatesResult.count || 0,
    avgPassRate,
    totalMCQs: poolStats.reduce((sum, s) => sum + s.totalQuestions, 0),
  };
}

// ── Categories page — every category, with MCQ counts ────────────────────────
export async function fetchAllCategoriesData(): Promise<{ categoryTree: CategoryWithChildren[]; poolStats: SubcategoryPoolStats[] }> {
  const supabase = await createClient();

  const [categoriesResult, questionsResult] = await Promise.all([
    supabase.from('categories').select('id, name, description, parent_id'),
    supabase.from('questions').select('category_id, subcategory_id, difficulty').range(0, 999999),
  ]);

  if (categoriesResult.error) console.error('[fetchAllCategoriesData] categories query failed:', categoriesResult.error);
  if (questionsResult.error) console.error('[fetchAllCategoriesData] questions query failed:', questionsResult.error);

  const allCategories = categoriesResult.data || [];
  const parents = allCategories.filter((c) => !c.parent_id);
  const categoryTree: CategoryWithChildren[] = parents.map((parent) => ({
    ...parent,
    children: allCategories.filter((c) => c.parent_id === parent.id),
  }));

  const questions = questionsResult.data || [];
  const statsMap: Record<string, SubcategoryPoolStats> = {};
  for (const q of questions) {
    if (!q.subcategory_id || !q.category_id) continue;
    if (!statsMap[q.subcategory_id]) {
      const sub = allCategories.find((c) => c.id === q.subcategory_id);
      const cat = allCategories.find((c) => c.id === q.category_id);
      statsMap[q.subcategory_id] = {
        subcategoryId: q.subcategory_id, subcategoryName: sub?.name || 'Unknown',
        categoryId: q.category_id, categoryName: cat?.name || 'Unknown',
        totalQuestions: 0, easyCount: 0, mediumCount: 0, hardCount: 0,
      };
    }
    statsMap[q.subcategory_id].totalQuestions++;
  }

  return { categoryTree, poolStats: Object.values(statsMap) };
}

// ── Blog list page ────────────────────────────────────────────────────────────
const BLOG_PAGE_SIZE = 8;

export type BlogSort = 'newest' | 'oldest' | 'title';

export async function fetchBlogsListData(
  page = 0,
  search = '',
  sort: BlogSort = 'newest'
): Promise<{ blogs: BlogListItem[]; total: number }> {
  const supabase = await createClient();
  const from = page * BLOG_PAGE_SIZE;
  const to = from + BLOG_PAGE_SIZE - 1;

  let query = supabase
    .from('blogs')
    .select('id, title, slug, excerpt, cover_image_url, tags, read_time_minutes, published_at, created_at', { count: 'exact' })
    .eq('is_published', true);

  if (search.trim()) {
    query = query.or(`title.ilike.%${search.trim()}%,excerpt.ilike.%${search.trim()}%`);
  }

  if (sort === 'oldest') query = query.order('published_at', { ascending: true });
  else if (sort === 'title') query = query.order('title', { ascending: true });
  else query = query.order('published_at', { ascending: false });

  const { data, error, count } = await query.range(from, to);

  if (error) console.error('[fetchBlogsListData] query failed:', error);
  return { blogs: (data || []) as BlogListItem[], total: count || 0 };
}

// ── Jobs list page ────────────────────────────────────────────────────────────
const JOB_PAGE_SIZE = 8;

export type JobSort = 'newest' | 'featured' | 'company';

export async function fetchJobsListData(
  page = 0,
  search = '',
  sort: JobSort = 'newest'
): Promise<{ jobs: JobListItem[]; total: number }> {
  const supabase = await createClient();
  const from = page * JOB_PAGE_SIZE;
  const to = from + JOB_PAGE_SIZE - 1;

  let query = supabase
    .from('jobs')
    .select('id, title, slug, company, company_logo_url, location, job_type, salary_range, is_featured, published_at, created_at', { count: 'exact' })
    .eq('is_published', true);

  if (search.trim()) {
    query = query.or(`title.ilike.%${search.trim()}%,company.ilike.%${search.trim()}%`);
  }

  if (sort === 'featured') query = query.order('is_featured', { ascending: false }).order('published_at', { ascending: false });
  else if (sort === 'company') query = query.order('company', { ascending: true });
  else query = query.order('published_at', { ascending: false });

  const { data, error, count } = await query.range(from, to);

  if (error) console.error('[fetchJobsListData] query failed:', error);
  return { jobs: (data || []) as JobListItem[], total: count || 0 };
}