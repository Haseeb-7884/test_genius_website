import type { MetadataRoute } from 'next';
// Public client, not the cookie-aware one — sitemap.xml is pure public data
// with no visitor-specific content, and cookies() would force this to
// regenerate on every crawl request instead of being cached.
import { createClient } from './supabase/public';



// Generated fresh on every request. It used to be built once at deploy time and
// then served frozen (stale slugs, missing new subjects, identical lastmod on
// every URL), which hurt indexing. Google fetches the sitemap rarely, so the
// extra DB reads are negligible.

type Row = { id: string; slug: string; parent_id: string | null; created_at?: string | null; updated_at?: string | null };
type SB = Awaited<ReturnType<typeof createClient>>;

// All rows of `categories` (parents or subjects) — paged so PostgREST's 1000-row cap
// can never silently cut the list. Tolerant: if created_at is unavailable, retries without it.
async function loadCategories(supabase: SB, parents: boolean): Promise<Row[]> {
  const out: Row[] = [];
  for (const cols of ['id, slug, parent_id, created_at, updated_at', 'id, slug, parent_id, created_at', 'id, slug, parent_id']) {
    out.length = 0;
    let failed = false;
    for (let from = 0; ; from += 1000) {
      let q = supabase.from('categories').select(cols);
      q = parents ? q.is('parent_id', null) : q.not('parent_id', 'is', null);
      const { data, error } = await q.order('id').range(from, from + 999);
      if (error) { failed = true; break; }
      const rows = (data || []) as unknown as Row[];
      out.push(...rows);
      if (rows.length < 1000) break;
    }
    if (!failed) return out;
  }
  return [];
}

// Dynamically includes every published blog post, job posting, and category
// — not just the static top-level pages. This is what actually helps Google
// discover and index individual content pages, not just list pages.
export async function buildSitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const baseUrl = 'https://testgenius.pk';
  const supabase = await createClient();

  const [parentRows, subjectRows, blogsResult, jobsResult, statsResult, hiddenResult] = await Promise.all([
    loadCategories(supabase, true),
    loadCategories(supabase, false),
    supabase.from('blogs').select('slug, updated_at').eq('is_published', true),
    supabase.from('jobs').select('slug, updated_at').eq('is_published', true),
    supabase.rpc('get_subcategory_mcq_public_stats'),
    // Hidden by the admin (tolerant: before the migration this just returns an error => none hidden).
    supabase.from('categories').select('id').eq('is_hidden', true),
  ]);
  const hiddenIds = new Set((((hiddenResult as { data?: { id: string }[] | null }).data) || []).map((r) => r.id));
  // Subjects with 0 MCQs are thin pages (noindex) — keep them out of the sitemap.
  // If the stats call fails (or returns nothing) we do NOT filter, so a hiccup can never
  // drop subjects from the sitemap.
  const statsOk = !statsResult.error && (statsResult.data || []).length > 0;
  const nonEmpty = new Set(((statsResult.data || []) as { subcategory_id: string }[]).map((r) => r.subcategory_id));
  const dateOf = (v?: string | null) => (v ? new Date(v) : undefined);

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/categories`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/jobs`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/disclaimer`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/editorial-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];

  const categoryPages: MetadataRoute.Sitemap = parentRows.filter((cat) => !hiddenIds.has(cat.id)).map((cat) => ({
    url: `${baseUrl}/categories/${cat.slug}`,
    lastModified: dateOf(cat.updated_at || cat.created_at),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  // Higher priority than category pages — these are where the real,
  // unique MCQ content and stats actually live, one per subject.
  const subjectPages: MetadataRoute.Sitemap = subjectRows.filter((sub) => !hiddenIds.has(sub.id) && !(sub.parent_id && hiddenIds.has(sub.parent_id)) && (!statsOk || nonEmpty.has(sub.id))).map((sub) => ({
    url: `${baseUrl}/subject/${sub.slug}`,
    lastModified: dateOf(sub.updated_at || sub.created_at),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const blogPages: MetadataRoute.Sitemap = (blogsResult.data || []).map((blog) => ({
    url: `${baseUrl}/blog/${blog.slug}`,
    lastModified: blog.updated_at,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const jobPages: MetadataRoute.Sitemap = (jobsResult.data || []).map((job) => ({
    url: `${baseUrl}/jobs/${job.slug}`,
    lastModified: job.updated_at,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  return [...staticPages, ...categoryPages, ...subjectPages, ...blogPages, ...jobPages];
}