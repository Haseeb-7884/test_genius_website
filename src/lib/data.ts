// Public, cookie-free client for every plain data read below — see
// ./supabase/public.ts for why this matters (it's what actually lets these
// pages' `revalidate` exports take effect instead of being silently
// overridden into full dynamic rendering on every request).
import { dayBounds } from './dayRange';
import { notExpiredFilter } from './jobExpiry';
import { unstable_cache } from 'next/cache';
import { createClient } from './supabase/public';
// Only getServerUser() below needs the cookie-aware client — that's the one
// place this file actually needs to know who's visiting.
import { createClient as createAuthClient } from './supabase/server';
import type { User } from '@supabase/supabase-js';
import {
  Category, CategoryWithChildren, SubcategoryWithStats, SubcategoryPoolStats, BlogListItem, JobListItem,
  QuestionListItem, HomePageData, PublicMcq, PublicMcqOption,
} from '../types';

// Confirmed working directly in Supabase: get_subcategory_mcq_stats() returns
// real, correctly-aggregated counts. This replaces every previous approach
// that fetched raw question rows and counted them in JavaScript — that
// approach had multiple places a bug could hide (pagination, matching
// logic). This has exactly one: the database does the counting itself.
interface McqStatRow {
  subcategory_id: string;
  category_id: string;
  total: number;
  easy: number;
  medium: number;
  hard: number;
}

// Shape returned by get_latest_public_questions() — see
// 20260812000000_add_public_latest_questions_rpc.sql.
interface PublicQuestionRow {
  id: string;
  question_text: string;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  subcategory_id: string | null;
  category_id: string | null;
  created_at: string;
}

// The search box feeds straight into a PostgREST `.or(...)` filter string
// below — `,` `(` `)` are structural characters in that mini-language
// (clause separator / grouping), so an unescaped search term could inject
// extra filter clauses instead of just being matched as text. This isn't
// SQL injection (PostgREST still parameterizes the actual SQL it runs
// underneath), but it's the same class of risk one level up, so it gets
// the same treatment: strip anything that isn't safe to sit inside a
// `column.ilike.%value%` clause before it's ever interpolated.
export function sanitizeSearchTerm(input: string): string {
  return input.trim().replace(/[,()]/g, '').slice(0, 100);
}

// Same content-only normalization the admin portal's own upload-time
// duplicate check uses (strip leading numbering, punctuation, filler words,
// then sort what's left) — used below to collapse reworded "variant" copies
// of the same question to a single card.
const DEDUP_STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'do', 'does', 'did', 'done',
  'what', 'which', 'who', 'whom', 'whose', 'when', 'where', 'why', 'how',
  'of', 'in', 'on', 'at', 'to', 'for', 'and', 'or', 'but', 'if', 'then', 'than',
  'this', 'that', 'these', 'those', 'it', 'its',
  'as', 'with', 'by', 'from', 'so', 'such', 'also',
]);

function normalizeForDedup(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/^\s*\d+[.)]\s*/, '')
    .replace(/[?.,!;:'"()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const tokens = cleaned.split(' ').filter((t) => t && !DEDUP_STOPWORDS.has(t));
  return Array.from(new Set(tokens)).sort().join(' ');
}

// Display-only cleanup (unlike normalizeForDedup above, which is
// comparison-only and never shown) — strips the same internal upload
// bookkeeping tag, e.g. "[Hard #41] ... (Variant 41)", that PracticeSession
// and TakeQuiz already strip on the quiz-taking screens.
function cleanQuestionText(text: string): string {
  return text
    .replace(/^\s*\[[^\]]*\]\s*/, '')
    .replace(/\s*\(variant\s*\d+\)\s*$/i, '')
    .trim();
}

// Switched from get_subcategory_mcq_stats to get_subcategory_mcq_public_stats
// (20260928000000_expert_tier_engagement.sql) — same shape (subcategory_id,
// category_id, total, easy, medium, hard), but this one explicitly excludes
// the new hidden 'expert' difficulty tier from every count. The old RPC is
// left untouched (its exact live definition was never in version control),
// this is a new, additive function this one call site now points at.
// Shared one-retry guard for RPCs whose failure mode is "silently render as
// empty/zero" rather than a visible error (fetchMcqStats and the two
// get_latest_public_questions_by_category call sites below). See
// idx_questions_subcategory_category_difficulty / idx_questions_category_
// created_at (20261003010000) for the actual root cause this is a backstop
// for — a slow aggregate/sort query occasionally hitting a timeout.
async function rpcWithRetry<T>(
  supabase: Awaited<ReturnType<typeof createClient>>,
  fn: string,
  args: Record<string, unknown>,
  label: string
): Promise<T[]> {
  const first = await supabase.rpc(fn, args);
  if (!first.error) return (first.data || []) as T[];
  console.error(`[${label}] RPC call failed, retrying once:`, first.error);
  const retry = await supabase.rpc(fn, args);
  if (retry.error) { console.error(`[${label}] retry also failed:`, retry.error); return []; }
  return (retry.data || []) as T[];
}

// How many questions a guest gets per free-practice batch. Admin-controlled
// (Admin panel → Guest Practice, stored in guest_practice_settings, enforced
// 5..50 by a CHECK constraint). Falls back to 20 — the long-standing value —
// if the row is unreadable for any reason, so guest practice never breaks
// just because the setting couldn't be fetched. Clamped again here so even
// an out-of-range value somehow in the table can't escape 5..50.
export const DEFAULT_GUEST_PRACTICE_LIMIT = 20;
export async function fetchGuestPracticeLimit(
  supabase?: Awaited<ReturnType<typeof createClient>>
): Promise<number> {
  try {
    const client = supabase ?? (await createClient());
    const { data, error } = await client
      .from('guest_practice_settings').select('question_limit').eq('id', 1).maybeSingle();
    if (error || !data) return DEFAULT_GUEST_PRACTICE_LIMIT;
    const n = Number(data.question_limit);
    if (!Number.isFinite(n)) return DEFAULT_GUEST_PRACTICE_LIMIT;
    return Math.min(50, Math.max(5, Math.trunc(n)));
  } catch {
    return DEFAULT_GUEST_PRACTICE_LIMIT;
  }
}

// ── Every row of `categories` ────────────────────────────────────────────────
// PostgREST returns at most 1000 rows per request. The table holds the categories AND every
// subject (well over 1000 rows), so a plain select silently drops rows in no fixed order. That
// is how some categories vanished from /categories. Paged in a fixed order, so nothing is lost.
async function selectAllCategories<T = Category>(
  supabase: Awaited<ReturnType<typeof createClient>>,
  cols: string,
): Promise<{ data: T[]; error: unknown }> {
  const out: T[] = [];
  // The server may return fewer rows than asked for (its own row limit can be below 1000), so the
  // next page starts after the rows actually received, and the loop stops only on an empty page.
  for (let from = 0, guard = 0; guard < 200; guard++) {
    const { data, error } = await supabase.from('categories').select(cols).order('id').range(from, from + 999);
    if (error) return { data: out, error };
    const rows = (data || []) as unknown as T[];
    if (rows.length === 0) break;
    out.push(...rows);
    from += rows.length;
  }
  return { data: out, error: null };
}

// ── Subjects/categories the admin has hidden (is_hidden = true) ──────────────
// Tolerant of the migration not being run yet (missing column => nothing hidden).
async function hiddenCategoryIdsUncached(): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from('categories').select('id').eq('is_hidden', true);
  if (error || !data) return [];
  return (data as { id: string }[]).map((r) => r.id);
}
export const hiddenCategoryIds = unstable_cache(hiddenCategoryIdsUncached, ['hidden-category-ids'], { revalidate: 60, tags: ['catalog'] });
async function hiddenSet(): Promise<Set<string>> { return new Set(await hiddenCategoryIds()); }
// A row is hidden if it, or its parent category, is hidden.
const notHidden = (hidden: Set<string>) => (c: { id: string; parent_id?: string | null }) =>
  !hidden.has(c.id) && !(c.parent_id && hidden.has(c.parent_id));

async function fetchMcqStatsRaw(supabase: Awaited<ReturnType<typeof createClient>>): Promise<McqStatRow[]> {
  const { data, error } = await supabase.rpc('get_subcategory_mcq_public_stats');
  if (!error) return (data || []) as McqStatRow[];

  // A failed stats call used to silently become an empty array here, which
  // renders as "0 MCQs" everywhere on the site — indistinguishable from a
  // genuinely empty category. Fixed at the root (idx_questions_subcategory_
  // category_difficulty, 20261003010000) for the actual cause, but a single
  // retry here is a cheap extra guard against any other one-off transient
  // failure (a connection blip, Supabase hiccup) still showing a real "0"
  // instead of trying once more first.
  console.error('[fetchMcqStats] RPC call failed, retrying once:', error);
  const retry = await supabase.rpc('get_subcategory_mcq_public_stats');
  if (retry.error) { console.error('[fetchMcqStats] retry also failed:', retry.error); return []; }
  return (retry.data || []) as McqStatRow[];
}

async function fetchMcqStats(supabase: Awaited<ReturnType<typeof createClient>>): Promise<McqStatRow[]> {
  const [rows, hidden] = await Promise.all([fetchMcqStatsRaw(supabase), hiddenSet()]);
  if (hidden.size === 0) return rows;
  return rows.filter((r) => !hidden.has(r.subcategory_id) && !hidden.has(r.category_id));
}

// Approved comment counts for one page of blog or job cards — a single
// grouped-in-JS query per listing page load (not one query per card), only
// counting comments that have actually cleared moderation.
async function fetchCommentCounts(
  supabase: Awaited<ReturnType<typeof createClient>>,
  column: 'blog_id' | 'job_id',
  ids: string[]
): Promise<Record<string, number>> {
  if (ids.length === 0) return {};
  const { data, error } = await supabase
    .from('comments')
    .select(column)
    .eq('status', 'approved')
    .in(column, ids);
  if (error) { console.error('[fetchCommentCounts] query failed:', error); return {}; }

  const counts: Record<string, number> = {};
  for (const row of (data || []) as Record<string, string>[]) {
    const id = row[column];
    counts[id] = (counts[id] || 0) + 1;
  }
  return counts;
}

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
    mcqStats,
    blogsResult,
    jobsResult,
    questionsResult,
  ] = await Promise.all([
    selectAllCategories(supabase, 'id, name, description, slug, parent_id'),
    supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('certificates').select('id', { count: 'exact', head: true }),
    supabase.from('attempts').select('passed'),
    fetchMcqStats(supabase),
    supabase.from('blogs').select('id, title, slug, excerpt, cover_image_url, tags, read_time_minutes, published_at, created_at')
      .eq('is_published', true).order('published_at', { ascending: false }).limit(3),
    supabase.from('jobs').select('id, title, slug, company, company_logo_url, location, job_type, salary_range, is_featured, published_at, created_at, expires_at')
      .eq('is_published', true).or(notExpiredFilter()).order('published_at', { ascending: false }).limit(3),
    // Latest MCQs section — goes through an RPC, not a direct `.from('questions')`
    // select. The `questions` table's SELECT policy is `TO authenticated`
    // only (see 20260530142051_create_initial_tables.sql), so an anon
    // website visitor gets zero rows from a direct select — no error,
    // just silently empty.
    //
    // get_latest_public_questions_by_category (20260929010000) — NOT the
    // older get_latest_public_questions. That one only ever looked at the
    // most-recent N rows, and a single bulk upload of hundreds/thousands of
    // rows (MAX_BULK = 2000) into one category fills that whole window,
    // leaving nothing from any other category to diversify with, no matter
    // how the JS here tried to slice it. This RPC finds each category's
    // single most-recent question directly in SQL, on the full table — so
    // it's correct no matter how large or skewed any one upload batch is.
    // Already returns at most 1 row per category, so no client-side
    // dedup/diversity logic is needed below at all anymore.
    rpcWithRetry<PublicQuestionRow>(supabase, 'get_latest_public_questions_by_category', { p_limit: 6 }, 'fetchHomePageData latest questions'),
  ]);

  // Surface any Supabase errors in the server terminal instead of silently
  // falling back to empty data — this is what actually tells us WHY
  // categories/blogs/jobs might be showing nothing. (MCQ stats errors are
  // logged inside fetchMcqStats itself.)
  const namedResults: [string, { error: unknown } ][] = [
    ['categories', categoriesResult], ['students', studentsResult],
    ['certificates', certificatesResult], ['attempts', attemptsResult],
    ['blogs', blogsResult], ['jobs', jobsResult],
    // 'questions' not included here — rpcWithRetry already logs its own
    // failures (including the retry) internally.
  ];
  for (const [name, result] of namedResults) {
    if (result.error) console.error(`[fetchHomePageData] "${name}" query failed:`, result.error);
  }

  // ── Build category tree (parents + children) ──────────────────────────────
  const hiddenH = await hiddenSet();
  const allCategories = (categoriesResult.data || []).filter(notHidden(hiddenH));
  const parents = allCategories.filter((c) => !c.parent_id);
  const categoryTree: CategoryWithChildren[] = parents.map((parent) => ({
    ...parent,
    children: allCategories.filter((c) => c.parent_id === parent.id),
  }));

  // ── Build pool stats (MCQ counts per subcategory) from the proven RPC ─────
  const poolStats: SubcategoryPoolStats[] = mcqStats.map((row) => {
    const sub = allCategories.find((c) => c.id === row.subcategory_id);
    const cat = allCategories.find((c) => c.id === row.category_id);
    return {
      subcategoryId: row.subcategory_id,
      subcategoryName: sub?.name || 'Unknown',
      categoryId: row.category_id,
      categoryName: cat?.name || 'Unknown',
      totalQuestions: row.total,
      easyCount: row.easy,
      mediumCount: row.medium,
      hardCount: row.hard,
    };
  });

  // ── Pass rate ──────────────────────────────────────────────────────────────
  const attempts = attemptsResult.data || [];
  const avgPassRate = attempts.length > 0
    ? Math.round((attempts.filter((a) => a.passed).length / attempts.length) * 100)
    : 0;

  // ── Latest questions, with subcategory/category names resolved the same
  // way poolStats does above (one categories fetch, matched in memory) ──────
  // get_latest_public_questions_by_category already returns at most one row
  // per category, most-recently-touched categories first — no client-side
  // dedup or diversity logic needed here anymore, just resolve names.
  //
  // Refresh timing: this whole function re-runs automatically every time
  // the homepage's ISR window elapses — `export const revalidate = 300` in
  // src/app/page.tsx, i.e. every 5 minutes — reading live data fresh each
  // time. A new upload shows up here within 5 minutes automatically; no
  // separate cron job or scheduled task needed.
  const latestQuestions: QuestionListItem[] = questionsResult
    .filter((q) => q.subcategory_id && q.category_id)
    .map((q) => {
      const sub = allCategories.find((c) => c.id === q.subcategory_id);
      const cat = allCategories.find((c) => c.id === q.category_id);
      return {
        id: q.id,
        // Strips the internal upload-bookkeeping prefix/suffix — e.g.
        // "[Hard #41] ... (Variant 41)" — that was never meant for a
        // student to see; same cleanup already applied on the quiz-taking
        // screens.
        question_text: cleanQuestionText(q.question_text),
        difficulty: q.difficulty,
        subcategory_id: q.subcategory_id as string,
        subcategoryName: sub?.name || 'General',
        subcategorySlug: sub?.slug || (q.subcategory_id as string),
        categoryId: q.category_id as string,
        categoryName: cat?.name || 'General',
        created_at: q.created_at,
      };
    });

  return {
    categoryTree,
    poolStats,
    latestBlogs: (blogsResult.data || []) as BlogListItem[],
    latestJobs: (jobsResult.data || []) as JobListItem[],
    latestQuestions,
    usersCount: studentsResult.count || 0,
    certificatesCount: certificatesResult.count || 0,
    avgPassRate,
    totalMCQs: poolStats.reduce((sum, s) => sum + s.totalQuestions, 0),
  };
}

// ── Categories page — every category, with MCQ counts ────────────────────────
async function fetchAllCategoriesDataUncached(): Promise<{ categoryTree: CategoryWithChildren[]; poolStats: SubcategoryPoolStats[] }> {
  const supabase = await createClient();

  const [categoriesResult, mcqStats] = await Promise.all([
    selectAllCategories(supabase, 'id, name, description, slug, parent_id'),
    fetchMcqStats(supabase),
  ]);

  if (categoriesResult.error) console.error('[fetchAllCategoriesData] categories query failed:', categoriesResult.error);

  const hiddenA = await hiddenSet();
  const allCategories = ((categoriesResult.data || []) as Category[]).filter(notHidden(hiddenA));
  const parents = allCategories.filter((c) => !c.parent_id);
  const categoryTree: CategoryWithChildren[] = parents.map((parent) => ({
    ...parent,
    children: allCategories.filter((c) => c.parent_id === parent.id),
  }));

  const poolStats: SubcategoryPoolStats[] = mcqStats.map((row) => {
    const sub = allCategories.find((c) => c.id === row.subcategory_id);
    const cat = allCategories.find((c) => c.id === row.category_id);
    return {
      subcategoryId: row.subcategory_id, subcategoryName: sub?.name || 'Unknown',
      categoryId: row.category_id, categoryName: cat?.name || 'Unknown',
      totalQuestions: row.total, easyCount: row.easy, mediumCount: row.medium, hardCount: row.hard,
    };
  });

  return { categoryTree, poolStats };
}

// ── Job / article categories (independent of the MCQ categories) ─────────────
export interface ContentCategoryLite { id: string; name: string; slug: string }

// Active categories that apply to jobs or articles (shown as filter chips).
// Returns [] if the table is not there yet, so pages keep working before the
// database migration is run.
async function fetchContentCategoriesPublicUncached(scope: 'jobs' | 'articles'): Promise<ContentCategoryLite[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('content_categories')
    .select('id, name, slug')
    .eq('is_active', true)
    .in('applies_to', [scope, 'both'])
    .order('sort_order')
    .order('name');
  if (error) return [];
  return (data || []) as ContentCategoryLite[];
}

async function categoryIdFromSlugUncached(slug: string): Promise<string | null | undefined> {
  // undefined = no filter requested; null = a filter was requested but no such category
  if (!slug) return undefined;
  const supabase = await createClient();
  const { data } = await supabase.from('content_categories').select('id').eq('slug', slug).eq('is_active', true).maybeSingle();
  return data?.id ?? null;
}

// ── Blog list page ────────────────────────────────────────────────────────────
const BLOG_PAGE_SIZE = 8;

export type BlogSort = 'newest' | 'oldest' | 'title';

async function fetchBlogsListDataUncached(
  page = 0,
  search = '',
  sort: BlogSort = 'newest',
  categorySlug = ''
): Promise<{ blogs: BlogListItem[]; total: number }> {
  const supabase = await createClient();
  const categoryId = await categoryIdFromSlugCached(categorySlug);
  if (categoryId === null) return { blogs: [], total: 0 };
  const from = page * BLOG_PAGE_SIZE;
  const to = from + BLOG_PAGE_SIZE - 1;

  let query = supabase
    .from('blogs')
    .select('id, title, slug, excerpt, cover_image_url, tags, read_time_minutes, published_at, created_at', { count: 'exact' })
    .eq('is_published', true);
  if (categoryId) query = query.eq('content_category_id', categoryId);

  const safeSearch = sanitizeSearchTerm(search);
  if (safeSearch) {
    query = query.or(`title.ilike.%${safeSearch}%,excerpt.ilike.%${safeSearch}%`);
  }

  // The final .order('id') makes the order total: with equal dates a page could otherwise repeat or skip rows.
  if (sort === 'oldest') query = query.order('published_at', { ascending: true });
  else if (sort === 'title') query = query.order('title', { ascending: true });
  else query = query.order('published_at', { ascending: false, nullsFirst: false });
  query = query.order('created_at', { ascending: false }).order('id', { ascending: true });

  const { data, error, count } = await query.range(from, to);

  if (error) console.error('[fetchBlogsListData] query failed:', error);
  const blogs = (data || []) as BlogListItem[];

  const commentCounts = await fetchCommentCounts(supabase, 'blog_id', blogs.map((b) => b.id));
  blogs.forEach((b) => { b.comment_count = commentCounts[b.id] || 0; });

  return { blogs, total: count || 0 };
}

// ── Jobs list page ────────────────────────────────────────────────────────────
const JOB_PAGE_SIZE = 8;

export type JobSort = 'newest' | 'featured' | 'company';

async function fetchJobsListDataUncached(
  page = 0,
  search = '',
  sort: JobSort = 'newest',
  categorySlug = ''
): Promise<{ jobs: JobListItem[]; total: number }> {
  const supabase = await createClient();
  const categoryId = await categoryIdFromSlugCached(categorySlug);
  if (categoryId === null) return { jobs: [], total: 0 };
  const from = page * JOB_PAGE_SIZE;
  const to = from + JOB_PAGE_SIZE - 1;

  let query = supabase
    .from('jobs')
    .select('id, title, slug, company, company_logo_url, location, job_type, salary_range, is_featured, published_at, created_at, expires_at', { count: 'exact' })
    .eq('is_published', true);
  // Closed / expired jobs stay in the list (they show an "Applications closed" label) so every job
  // is reachable from /jobs and the page count matches the number of jobs.
  if (categoryId) query = query.eq('content_category_id', categoryId);

  const safeSearch = sanitizeSearchTerm(search);
  if (safeSearch) {
    query = query.or(`title.ilike.%${safeSearch}%,company.ilike.%${safeSearch}%`);
  }

  // The final .order('id') makes the order total: with equal dates a page could otherwise repeat or skip rows.
  if (sort === 'featured') query = query.order('is_featured', { ascending: false }).order('published_at', { ascending: false });
  else if (sort === 'company') query = query.order('company', { ascending: true });
  else query = query.order('published_at', { ascending: false, nullsFirst: false });
  query = query.order('created_at', { ascending: false }).order('id', { ascending: true });

  const { data, error, count } = await query.range(from, to);

  if (error) console.error('[fetchJobsListData] query failed:', error);
  const jobs = (data || []) as JobListItem[];

  const commentCounts = await fetchCommentCounts(supabase, 'job_id', jobs.map((j) => j.id));
  jobs.forEach((j) => { j.comment_count = commentCounts[j.id] || 0; });

  return { jobs, total: count || 0 };
}

// ── Posts of one day (Pakistan time) ─────────────────────────────────────────
// Not stored anywhere: just the published posts whose publish time falls in
// that day, newest first. Capped so one huge day can't make the page heavy.
const DAY_LIMIT = 100;

async function fetchJobsByDayUncached(day: string): Promise<JobListItem[]> {
  const { start, end } = dayBounds(day);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('jobs')
    .select('id, title, slug, company, company_logo_url, location, job_type, salary_range, is_featured, published_at, created_at, expires_at')
    .eq('is_published', true).gte('published_at', start).lt('published_at', end)
    .order('published_at', { ascending: false }).limit(DAY_LIMIT);
  if (error) console.error('[fetchJobsByDay] query failed:', error);
  return (data || []) as JobListItem[];
}

async function fetchBlogsByDayUncached(day: string): Promise<BlogListItem[]> {
  const { start, end } = dayBounds(day);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('blogs')
    .select('id, title, slug, excerpt, cover_image_url, tags, read_time_minutes, published_at, created_at')
    .eq('is_published', true).gte('published_at', start).lt('published_at', end)
    .order('published_at', { ascending: false }).limit(DAY_LIMIT);
  if (error) console.error('[fetchBlogsByDay] query failed:', error);
  return (data || []) as BlogListItem[];
}

// ── Cached wrappers ──────────────────────────────────────────────────────────
// The list pages read ?page / ?search / ?category, so they render on every
// click. Each render used to make 3–4 database round-trips in a row (category
// lookup → list → comment counts), which is what made Jobs / Blog feel slow.
// These cache each distinct query for 2 minutes (new posts still appear within
// minutes) — repeat clicks and shared filters are instant.
const LIST_CACHE_SECONDS = 60;
export const fetchContentCategoriesPublic = unstable_cache(fetchContentCategoriesPublicUncached, ['content-categories-public'], { revalidate: LIST_CACHE_SECONDS, tags: ['content'] });
const categoryIdFromSlugCached = unstable_cache(categoryIdFromSlugUncached, ['content-category-id'], { revalidate: LIST_CACHE_SECONDS, tags: ['content'] });
export const fetchBlogsListData = unstable_cache(fetchBlogsListDataUncached, ['blogs-list'], { revalidate: LIST_CACHE_SECONDS, tags: ['content'] });
export const fetchJobsListData = unstable_cache(fetchJobsListDataUncached, ['jobs-list'], { revalidate: LIST_CACHE_SECONDS, tags: ['content'] });

// ── Category detail page — one category + its subcategories with counts ─────
async function fetchCategoryDetailDataUncached(categorySlug: string): Promise<{
  category: Category | null;
  subcategories: SubcategoryWithStats[];
}> {
  const supabase = await createClient();

  const categoryResult = await supabase.from('categories').select('id, name, description, slug, parent_id, updated_at, created_at').eq('slug', categorySlug).maybeSingle();
  if (categoryResult.error) console.error('[fetchCategoryDetailData] category query failed:', categoryResult.error);

  const hiddenD = await hiddenSet();
  const category = (categoryResult.data as Category) || null;
  if (!category || hiddenD.has(category.id)) return { category: null, subcategories: [] };

  const [childrenResult, mcqStats] = await Promise.all([
    supabase.from('categories').select('id, name, description, slug, parent_id').eq('parent_id', category.id),
    fetchMcqStats(supabase),
  ]);
  if (childrenResult.error) console.error('[fetchCategoryDetailData] children query failed:', childrenResult.error);

  const statsMap: Record<string, { total: number; easy: number; medium: number; hard: number }> = {};
  for (const row of mcqStats) {
    if (row.category_id !== category.id) continue;
    statsMap[row.subcategory_id] = { total: row.total, easy: row.easy, medium: row.medium, hard: row.hard };
  }

  return {
    category,
    subcategories: (childrenResult.data || []).filter((sub) => !hiddenD.has(sub.id)).map((sub) => ({
      ...(sub as Category),
      stats: statsMap[sub.id] || { total: 0, easy: 0, medium: 0, hard: 0 },
    })),
  };
}

// ── Blog post detail page ─────────────────────────────────────────────────────
export interface BlogPost extends BlogListItem {
  noindex?: boolean | null;
  content: string;
  meta_title: string | null;
  meta_description: string | null;
  category_id: string | null;
  subcategory_id: string | null;
  content_category_id?: string | null;
  author_name: string | null;
  quick_answer?: string | null;
  faqs?: { question: string; answer: string }[] | null;
  updated_at: string;
}

// Sidebar lists on article / job pages: items from the same subject come first,
// then the list is topped up with the newest posts so the sidebar is never
// empty (most posts have no subject set).
const SIDEBAR_COUNT = 5;
const BLOG_COLS = 'id, title, slug, excerpt, cover_image_url, tags, read_time_minutes, published_at, created_at';
const JOB_COLS = 'id, title, slug, company, company_logo_url, location, job_type, salary_range, is_featured, published_at, created_at, expires_at';
function topUp<T extends { id: string }>(related: T[], latest: T[], excludeId: string): T[] {
  const out = [...related];
  for (const item of latest) {
    if (out.length >= SIDEBAR_COUNT) break;
    if (item.id !== excludeId && !out.some((x) => x.id === item.id)) out.push(item);
  }
  return out.slice(0, SIDEBAR_COUNT);
}

export async function fetchBlogBySlugData(slug: string) {
  const supabase = await createClient();

  const { data: blog, error } = await supabase
    .from('blogs')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) console.error('[fetchBlogBySlugData] query failed:', error);
  if (!blog) return { blog: null, relatedBlogs: [], relatedJobs: [], subcategoryName: null, category: null as ContentCategoryLite | null };

  const manualIds: string[] = Array.isArray((blog as { related_blog_ids?: string[] | null }).related_blog_ids)
    ? ((blog as { related_blog_ids?: string[] | null }).related_blog_ids as string[]).slice(0, SIDEBAR_COUNT) : [];
  const blogTags: string[] = Array.isArray(blog.tags) ? blog.tags.filter(Boolean).slice(0, 10) : [];

  const [relatedBlogsResult, relatedJobsResult, subcategoryResult, latestBlogsResult, latestJobsResult, categoryResult, manualResult, tagResult] = await Promise.all([
    blog.content_category_id
      ? supabase.from('blogs').select(BLOG_COLS)
          .eq('content_category_id', blog.content_category_id).eq('is_published', true).neq('id', blog.id).limit(SIDEBAR_COUNT)
      : Promise.resolve({ data: [] }),
    blog.content_category_id
      ? supabase.from('jobs').select(JOB_COLS)
          .eq('content_category_id', blog.content_category_id).eq('is_published', true).limit(SIDEBAR_COUNT)
      : Promise.resolve({ data: [] }),
    blog.subcategory_id
      ? supabase.from('categories').select('name').eq('id', blog.subcategory_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from('blogs').select(BLOG_COLS).eq('is_published', true).order('published_at', { ascending: false }).limit(SIDEBAR_COUNT + 1),
    supabase.from('jobs').select(JOB_COLS).eq('is_published', true).or(notExpiredFilter()).order('published_at', { ascending: false }).limit(SIDEBAR_COUNT + 1),
    blog.content_category_id
      ? supabase.from('content_categories').select('id, name, slug').eq('id', blog.content_category_id).maybeSingle()
      : Promise.resolve({ data: null }),
    manualIds.length
      ? supabase.from('blogs').select(BLOG_COLS).in('id', manualIds).eq('is_published', true)
      : Promise.resolve({ data: [] }),
    blogTags.length
      ? supabase.from('blogs').select(BLOG_COLS).overlaps('tags', blogTags).eq('is_published', true).neq('id', blog.id)
          .order('published_at', { ascending: false }).limit(SIDEBAR_COUNT)
      : Promise.resolve({ data: [] }),
  ]);

  // Order: hand-picked first (in the order chosen), then same tags, then same category, then newest.
  const manualMap = new Map(((manualResult.data || []) as BlogListItem[]).map((b) => [b.id, b]));
  const manualList = manualIds.map((id) => manualMap.get(id)).filter((b): b is BlogListItem => !!b && b.id !== blog.id);
  const combined: BlogListItem[] = [...manualList];
  for (const b of [...((tagResult.data || []) as BlogListItem[]), ...((relatedBlogsResult.data || []) as BlogListItem[])]) {
    if (!combined.some((x) => x.id === b.id)) combined.push(b);
  }

  return {
    blog: blog as BlogPost,
    relatedBlogs: topUp(combined, (latestBlogsResult.data || []) as BlogListItem[], blog.id),
    relatedJobs: topUp((relatedJobsResult.data || []) as JobListItem[], (latestJobsResult.data || []) as JobListItem[], ''),
    subcategoryName: subcategoryResult.data?.name || null,
    category: (categoryResult.data || null) as ContentCategoryLite | null,
  };
}

// ── Job posting detail page ───────────────────────────────────────────────────
export interface JobPost extends JobListItem {
  apply_status?: 'open' | 'closing_soon' | 'closed' | 'expired' | null;
  noindex?: boolean | null;
  author_name?: string | null;
  key_facts?: Record<string, string> | null;
  description: string;
  requirements: string;
  apply_url: string | null;
  apply_email: string | null;
  apply_phone: string | null;
  apply_whatsapp: string | null;
  category_id: string | null;
  subcategory_id: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  content_category_id?: string | null;
  banner_image_url?: string | null;
  attachment_url?: string | null;
  attachment_name?: string | null;
  expires_at?: string | null;
  quick_answer?: string | null;
  faqs?: { question: string; answer: string }[] | null;
  updated_at: string;
}

export async function fetchJobBySlugData(slug: string) {
  const supabase = await createClient();

  const { data: job, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) console.error('[fetchJobBySlugData] query failed:', error);
  if (!job) return { job: null, relatedJobs: [], relatedBlogs: [], subcategoryName: null, subject: null as { name: string; slug: string; total: number } | null, category: null as ContentCategoryLite | null };

  const [relatedJobsResult, relatedBlogsResult, subcategoryResult, latestJobsResult, latestBlogsResult, categoryResult] = await Promise.all([
    job.content_category_id
      ? supabase.from('jobs').select(JOB_COLS)
          .eq('content_category_id', job.content_category_id).eq('is_published', true).neq('id', job.id).limit(SIDEBAR_COUNT)
      : Promise.resolve({ data: [] }),
    job.content_category_id
      ? supabase.from('blogs').select(BLOG_COLS)
          .eq('content_category_id', job.content_category_id).eq('is_published', true).limit(SIDEBAR_COUNT)
      : Promise.resolve({ data: [] }),
    job.subcategory_id
      ? supabase.from('categories').select('name, slug').eq('id', job.subcategory_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from('jobs').select(JOB_COLS).eq('is_published', true).or(notExpiredFilter()).order('published_at', { ascending: false }).limit(SIDEBAR_COUNT + 1),
    supabase.from('blogs').select(BLOG_COLS).eq('is_published', true).order('published_at', { ascending: false }).limit(SIDEBAR_COUNT + 1),
    job.content_category_id
      ? supabase.from('content_categories').select('id, name, slug').eq('id', job.content_category_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  // Live MCQ count for the linked practice subject (drives "Practise N free MCQs").
  let subjectTotal = 0;
  if (job.subcategory_id) {
    const rows = await fetchMcqStatsRaw(supabase);
    subjectTotal = rows.filter((r) => r.subcategory_id === job.subcategory_id).reduce((n, r) => n + (r.total || 0), 0);
  }

  return {
    job: job as JobPost,
    relatedJobs: topUp((relatedJobsResult.data || []) as JobListItem[], (latestJobsResult.data || []) as JobListItem[], job.id),
    relatedBlogs: topUp((relatedBlogsResult.data || []) as BlogListItem[], (latestBlogsResult.data || []) as BlogListItem[], ''),
    subcategoryName: subcategoryResult.data?.name || null,
    subject: subcategoryResult.data?.slug
      ? { name: subcategoryResult.data.name as string, slug: subcategoryResult.data.slug as string, total: subjectTotal }
      : null,
    category: (categoryResult.data || null) as ContentCategoryLite | null,
  };
}

// ── Subject/MCQ page ───────────────────────────────────────────────────────────
async function fetchSubjectDetailDataUncached(subjectSlug: string): Promise<{
  subject: Category | null;
  parentCategoryName: string | null;
  parentCategorySlug: string | null;
  stats: { total: number; easy: number; medium: number; hard: number };
  relatedBlogs: BlogListItem[];
  relatedJobs: JobListItem[];
  latestQuestions: QuestionListItem[];
}> {
  const supabase = await createClient();

  const subResult = await supabase.from('categories').select('id, name, description, slug, parent_id, updated_at, created_at').eq('slug', subjectSlug).maybeSingle();
  if (subResult.error) console.error('[fetchSubjectDetailData] subcategory query failed:', subResult.error);
  if (!subResult.error && !subResult.data) console.error(`[fetchSubjectDetailData] no category row found for slug: "${subjectSlug}" - check this slug actually exists in the categories table`);

  const hiddenS = await hiddenSet();
  const subjectRaw = (subResult.data as Category) || null;
  const subject = subjectRaw && !hiddenS.has(subjectRaw.id) && !(subjectRaw.parent_id && hiddenS.has(subjectRaw.parent_id)) ? subjectRaw : null;
  if (!subject) {
    return { subject: null, parentCategoryName: null, parentCategorySlug: null, stats: { total: 0, easy: 0, medium: 0, hard: 0 }, relatedBlogs: [], relatedJobs: [], latestQuestions: [] };
  }

  // Same "fresh questions" preview as the homepage's Latest MCQs section —
  // reuses the exact same batch-size-independent RPC (see fetchHomePageData
  // above for the full story on why it has to be DISTINCT ON in SQL rather
  // than a JS-side scan), just asked for 8 instead of 6 since this section
  // shows more on large screens. Site-wide latest-by-category, not filtered
  // to this one subject — same as the homepage — so a visitor browsing one
  // subject still sees what's fresh everywhere else too.
  const [mcqStats, blogsResult, jobsResult, categoriesResult, latestQuestionsResult] = await Promise.all([
    fetchMcqStats(supabase),
    supabase.from('blogs').select('id, title, slug, excerpt, cover_image_url, tags, read_time_minutes, published_at, created_at')
      .eq('subcategory_id', subject.id).eq('is_published', true).limit(3),
    supabase.from('jobs').select('id, title, slug, company, company_logo_url, location, job_type, salary_range, is_featured, published_at, created_at, expires_at')
      .eq('subcategory_id', subject.id).eq('is_published', true).or(notExpiredFilter()).limit(3),
    selectAllCategories<Pick<Category, 'id' | 'name' | 'slug' | 'parent_id'>>(supabase, 'id, name, slug, parent_id'),
    rpcWithRetry<PublicQuestionRow>(supabase, 'get_latest_public_questions_by_category', { p_limit: 8 }, 'fetchSubjectDetailData latest questions'),
  ]);

  const allCategoriesForNames = categoriesResult.data || [];
  const latestQuestions: QuestionListItem[] = latestQuestionsResult
    .filter((q) => q.subcategory_id && q.category_id)
    .map((q) => {
      const sub = allCategoriesForNames.find((c) => c.id === q.subcategory_id);
      const cat = allCategoriesForNames.find((c) => c.id === q.category_id);
      return {
        id: q.id,
        question_text: cleanQuestionText(q.question_text),
        difficulty: q.difficulty,
        subcategory_id: q.subcategory_id as string,
        subcategoryName: sub?.name || 'General',
        subcategorySlug: sub?.slug || (q.subcategory_id as string),
        categoryId: q.category_id as string,
        categoryName: cat?.name || 'General',
        created_at: q.created_at,
      };
    });

  const statRow = mcqStats.find((row) => row.subcategory_id === subject.id);
  const stats = statRow
    ? { total: statRow.total, easy: statRow.easy, medium: statRow.medium, hard: statRow.hard }
    : { total: 0, easy: 0, medium: 0, hard: 0 };

  let parentCategoryName: string | null = null;
  let parentCategorySlug: string | null = null;
  if (subject.parent_id) {
    const { data: parent } = await supabase.from('categories').select('name, slug').eq('id', subject.parent_id).maybeSingle();
    parentCategoryName = parent?.name || null;
    parentCategorySlug = parent?.slug || null;
  }

  return {
    subject,
    parentCategoryName,
    parentCategorySlug,
    stats,
    relatedBlogs: (blogsResult.data || []) as BlogListItem[],
    relatedJobs: (jobsResult.data || []) as JobListItem[],
    latestQuestions,
  };
}

// ── Crawlable MCQ preview for subject pages (SEO) ────────────────────────────
// The subject landing page server-renders up to 20 real MCQs *of that
// subject* — question, options, correct answer and explanation — in plain
// HTML, so search engines can index the actual question bank instead of only
// counts and a templated About paragraph (Phase 1.1 of the SEO plan; exact-
// question searches are how competitors' question pages rank).
//
// Data source is the SAME anon-granted RPC the guest-practice flow already
// uses (get_guest_practice_questions) — it is SECURITY DEFINER, narrowly
// scoped to one subcategory, and already exposes options + correct answers
// + explanations to anonymous visitors through /subject/[slug]/practice, so
// rendering a fixed sample on the landing page exposes nothing new. No new
// RPC, no RLS change, no service-role key. A fixed sample (not the full
// bank) is deliberate: the interactive practice/quiz flow stays the product,
// the landing page carries enough real content to rank.
// Ask for 30 so dedupe/filter losses still leave a full page of 20.
const SUBJECT_PREVIEW_LIMIT = 20;
const SUBJECT_PREVIEW_FETCH = 30;

interface GuestPracticeRow {
  id: string;
  question_text: string;
  explanation?: string | null;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  options: unknown;
}

async function fetchSubjectMcqPreviewUncached(subcategoryId: string): Promise<PublicMcq[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_guest_practice_questions', {
    p_subcategory_id: subcategoryId,
    p_limit: SUBJECT_PREVIEW_FETCH,
    p_difficulty: null,
  });
  if (error) {
    console.error('[fetchSubjectMcqPreview] RPC failed:', error);
    return [];
  }

  const seen = new Set<string>();
  const out: PublicMcq[] = [];
  for (const row of (data || []) as GuestPracticeRow[]) {
    if (out.length >= SUBJECT_PREVIEW_LIMIT) break;
    const options = (Array.isArray(row.options) ? row.options : []) as PublicMcqOption[];
    // Only render questions that can be shown completely and honestly:
    // at least 2 options and a marked correct answer.
    if (!row.question_text || options.length < 2) continue;
    if (!options.some((o) => o && o.is_correct && o.option_text)) continue;
    const key = normalizeForDedup(row.question_text);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      id: row.id,
      question_text: cleanQuestionText(row.question_text),
      explanation: row.explanation?.trim() ? row.explanation.trim() : null,
      difficulty: row.difficulty ?? null,
      options: options.map((o) => ({ id: o.id, option_text: o.option_text, is_correct: !!o.is_correct })),
    });
  }
  return out;
}

// Cached like the other subject data (10 minutes, matching the subject
// page's own revalidate) — crawlers and most visitors get the cached HTML,
// and the random RPC sample only re-rolls on revalidation.
const _subjectMcqPreviewCached = unstable_cache(fetchSubjectMcqPreviewUncached, ['subject-mcq-preview'], { revalidate: 120, tags: ['catalog'] });

export async function fetchSubjectMcqPreview(subcategoryId: string): Promise<PublicMcq[]> {
  if (!subcategoryId) return [];
  try {
    return await _subjectMcqPreviewCached(subcategoryId);
  } catch (err) {
    console.error('[fetchSubjectMcqPreview] cached call failed, retrying live:', err);
    return fetchSubjectMcqPreviewUncached(subcategoryId);
  }
}

// ── Paged, crawlable question list (/subject/[slug]/mcqs/[page]) ────────────
// Stable order (oldest first) so a page always shows the same questions. Uses the SQL function
// get_subject_questions_page (same public fields as the guest practice RPC, expert tier excluded).
// If that function has not been created yet this returns null and the list pages simply 404.
export const SUBJECT_LIST_PAGE_SIZE = 50;

async function fetchSubjectQuestionsPageUncached(subcategoryId: string, page: number): Promise<PublicMcq[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_subject_questions_page', {
    p_subcategory_id: subcategoryId,
    p_limit: SUBJECT_LIST_PAGE_SIZE,
    p_offset: Math.max(0, page - 1) * SUBJECT_LIST_PAGE_SIZE,
  });
  if (error) return null;
  const out: PublicMcq[] = [];
  for (const row of (data || []) as GuestPracticeRow[]) {
    const options = (Array.isArray(row.options) ? row.options : []) as PublicMcqOption[];
    if (!row.question_text || options.length < 2 || !options.some((o) => o && o.is_correct && o.option_text)) continue;
    out.push({
      id: row.id,
      question_text: cleanQuestionText(row.question_text),
      explanation: row.explanation?.trim() ? row.explanation.trim() : null,
      difficulty: row.difficulty ?? null,
      options: options.map((o) => ({ id: o.id, option_text: o.option_text, is_correct: !!o.is_correct })),
    });
  }
  return out;
}
const _subjectQuestionsPageCached = unstable_cache(fetchSubjectQuestionsPageUncached, ['subject-questions-page'], { revalidate: 600, tags: ['catalog'] });

export async function fetchSubjectQuestionsPage(subcategoryId: string, page: number): Promise<PublicMcq[] | null> {
  if (!subcategoryId || page < 1) return null;
  try { return await _subjectQuestionsPageCached(subcategoryId, page); }
  catch { return fetchSubjectQuestionsPageUncached(subcategoryId, page); }
}

// ── Server-side auth check ───────────────────────────────────────────────────
// Unlike the Navbar's lightweight client-side check, this runs in the Server
// Component itself and is reliable for deciding what content to render —
// this is exactly why the middleware above exists, to keep this accurate.
export async function getServerUser(): Promise<User | null> {
  const supabase = await createAuthClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

// ── Short-lived data cache for the public listing pages ─────────────────────
// The categories / category / subject pages used to hit the database on every
// visit (the category pages read searchParams, which forces per-request
// rendering). These wrappers keep the result for 5 minutes, so most visits and
// every crawler hit are served from cache — faster TTFB, less database load.
// An empty / "not found" result is never trusted from the cache: it is
// re-checked live, so a temporary database hiccup can't turn into a cached 404.
const DATA_CACHE_SECONDS = 60;

const _allCategoriesCached = unstable_cache(fetchAllCategoriesDataUncached, ['all-categories'], { revalidate: DATA_CACHE_SECONDS, tags: ['catalog'] });
const _categoryDetailCached = unstable_cache(fetchCategoryDetailDataUncached, ['category-detail'], { revalidate: DATA_CACHE_SECONDS, tags: ['catalog'] });
const _subjectDetailCached = unstable_cache(fetchSubjectDetailDataUncached, ['subject-detail'], { revalidate: DATA_CACHE_SECONDS, tags: ['catalog'] });

export async function fetchAllCategoriesData() {
  const r = await _allCategoriesCached();
  return r.categoryTree.length > 0 ? r : fetchAllCategoriesDataUncached();
}
// Safety net: a cached payload is only used when it really belongs to the requested slug. If a
// cached entry ever came back for a different subject / category, it is thrown away and the page
// is read live — so one URL can never show another subject's content.
export async function fetchCategoryDetailData(categorySlug: string) {
  const r = await _categoryDetailCached(categorySlug);
  return r.category && r.category.slug === categorySlug ? r : fetchCategoryDetailDataUncached(categorySlug);
}
export async function fetchSubjectDetailData(subjectSlug: string) {
  const r = await _subjectDetailCached(subjectSlug);
  return r.subject && r.subject.slug === subjectSlug ? r : fetchSubjectDetailDataUncached(subjectSlug);
}
export const fetchJobsByDay = unstable_cache(fetchJobsByDayUncached, ['jobs-by-day'], { revalidate: LIST_CACHE_SECONDS, tags: ['content'] });
export const fetchBlogsByDay = unstable_cache(fetchBlogsByDayUncached, ['blogs-by-day'], { revalidate: LIST_CACHE_SECONDS, tags: ['content'] });

// ── Admin-written SEO meta + merged/renamed subject redirects ────────────────
// Both are tolerant of the migration not being run yet (missing column/table
// just means "nothing set"), so the site never breaks because of them.
async function fetchCategoryMetaUncached(slug: string): Promise<{ meta_title: string | null; meta_description: string | null }> {
  const supabase = await createClient();
  const { data, error } = await supabase.from('categories').select('meta_title, meta_description').eq('slug', slug).maybeSingle();
  if (error || !data) return { meta_title: null, meta_description: null };
  const d = data as { meta_title?: string | null; meta_description?: string | null };
  return { meta_title: d.meta_title?.trim() || null, meta_description: d.meta_description?.trim() || null };
}
export const fetchCategoryMeta = unstable_cache(fetchCategoryMetaUncached, ['category-meta'], { revalidate: DATA_CACHE_SECONDS, tags: ['catalog'] });

// Where an old (merged, renamed or removed) subject/category slug now lives:
// the path to send visitors and Google to (301), or null.
export async function fetchSlugRedirect(slug: string): Promise<string | null> {
  const supabase = await createClient();
  // Old links that use the category's internal id (a long UUID) instead of its slug.
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug)) {
    const { data: byId } = await supabase.from('categories').select('slug, parent_id').eq('id', slug).maybeSingle();
    const row = byId as { slug: string | null; parent_id: string | null } | null;
    if (!row?.slug) return null;
    return row.parent_id ? `/subject/${row.slug}` : `/categories/${row.slug}`;
  }
  const { data, error } = await supabase.from('category_redirects').select('new_slug').eq('old_slug', slug).maybeSingle();
  if (error || !data) return null;
  const newSlug = (data as { new_slug: string }).new_slug;
  if (!newSlug) return null;
  const { data: target } = await supabase.from('categories').select('parent_id').eq('slug', newSlug).maybeSingle();
  if (!target) return null;
  return (target as { parent_id: string | null }).parent_id ? `/subject/${newSlug}` : `/categories/${newSlug}`;
}

// Newest articles and open jobs, shown as links in the footer of every page so
// Google finds fresh posts quickly (cached for 10 minutes).
export type FooterLink = { title: string; href: string };
async function fetchFooterLatestUncached(): Promise<{ blogs: FooterLink[]; jobs: FooterLink[] }> {
  const supabase = await createClient();
  const [b, j] = await Promise.all([
    supabase.from('blogs').select('title, slug').eq('is_published', true).order('published_at', { ascending: false }).limit(6),
    supabase.from('jobs').select('title, slug').eq('is_published', true).or(notExpiredFilter()).order('published_at', { ascending: false }).limit(6),
  ]);
  return {
    blogs: (b.data || []).map((x) => ({ title: x.title as string, href: `/blog/${x.slug}` })),
    jobs: (j.data || []).map((x) => ({ title: x.title as string, href: `/jobs/${x.slug}` })),
  };
}
export const fetchFooterLatest = unstable_cache(fetchFooterLatestUncached, ['footer-latest'], { revalidate: 600, tags: ['content'] });
