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
    // Next page starts after the rows actually received (the server's row limit may be under 1000);
    // stop on an empty page.
    for (let from = 0, guard = 0; guard < 200; guard++) {
      let q = supabase.from('categories').select(cols);
      q = parents ? q.is('parent_id', null) : q.not('parent_id', 'is', null);
      const { data, error } = await q.order('id').range(from, from + 999);
      if (error) { failed = true; break; }
      const rows = (data || []) as unknown as Row[];
      if (rows.length === 0) break;
      out.push(...rows);
      from += rows.length;
    }
    if (!failed) return out;
  }
  return [];
}

// Dynamically includes every published blog post, job posting, and category
// — not just the static top-level pages. This is what actually helps Google
// discover and index individual content pages, not just list pages.
export async function buildSitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://testgenius.pk';
  const supabase = await createClient();

  const [parentRows, subjectRows, blogsResult, jobsResult, statsResult, hiddenResult] = await Promise.all([
    loadCategories(supabase, true),
    loadCategories(supabase, false),
    // Only posts the admin has approved for Google ("Add to Google" on in the editor = noindex false).
    // New posts start hidden (noindex true) and stay out of the sitemap until approved.
    supabase.from('blogs').select('slug, updated_at').eq('is_published', true).eq('noindex', false),
    // Closed jobs stay online ("Applications closed"), so they stay in the sitemap too (if approved).
    supabase.from('jobs').select('slug, updated_at').eq('is_published', true).eq('noindex', false),
    supabase.rpc('get_subcategory_mcq_public_stats'),
    // Hidden by the admin (tolerant: before the migration this just returns an error => none hidden).
    supabase.from('categories').select('id').eq('is_hidden', true),
  ]);
  // Legal pages are edited in the admin panel (Site Settings) — use its newest edit time (tolerant if unavailable).
  const settingsRes = await supabase.from('site_settings').select('updated_at').order('updated_at', { ascending: false }).limit(1);
  const hiddenIds = new Set((((hiddenResult as { data?: { id: string }[] | null }).data) || []).map((r) => r.id));
  // Subjects with 0 MCQs are thin pages (noindex) — keep them out of the sitemap.
  // If the stats call fails (or returns nothing) we do NOT filter, so a hiccup can never
  // drop subjects from the sitemap.
  const statsOk = !statsResult.error && (statsResult.data || []).length > 0;
  const nonEmpty = new Set(((statsResult.data || []) as { subcategory_id: string }[]).map((r) => r.subcategory_id));
  const dateOf = (v?: string | null) => (v ? new Date(v) : undefined);

  // Real "last modified" dates for the static pages (no more one shared timestamp).
  const maxDate = (vals: (string | null | undefined)[], fallback: Date): Date => {
    let best = 0;
    for (const v of vals) { const t = v ? new Date(v).getTime() : 0; if (t > best) best = t; }
    return best ? new Date(best) : fallback;
  };
  // Pages whose text lives in code: bump these when the page text changes.
  const ABOUT_UPDATED = new Date('2026-12-20');
  const LEGAL_UPDATED = new Date('2026-12-13'); // Terms / Disclaimer text now lives in code
  const PRIVACY_UPDATED = new Date('2026-12-20'); // Privacy: regional cookie wording
  const CONTACT_UPDATED = new Date('2026-12-08');
  const EDITORIAL_UPDATED = new Date('2026-12-20');
  const blogRows = ((blogsResult as { data?: { updated_at?: string | null }[] | null }).data) || [];
  const jobRows = ((jobsResult as { data?: { updated_at?: string | null }[] | null }).data) || [];
  const blogsNewest = maxDate(blogRows.map((b) => b.updated_at), ABOUT_UPDATED);
  const jobsNewest = maxDate(jobRows.map((j) => j.updated_at), ABOUT_UPDATED);
  const categoriesNewest = maxDate([...parentRows, ...subjectRows].map((c) => c.updated_at || c.created_at), ABOUT_UPDATED);
  const homeNewest = maxDate([blogsNewest.toISOString(), jobsNewest.toISOString(), categoriesNewest.toISOString()], ABOUT_UPDATED);
  const settingsData = (settingsRes as { data?: { updated_at?: string | null }[] | null }).data;
  const legalUpdated = maxDate([settingsData?.[0]?.updated_at, LEGAL_UPDATED.toISOString()], LEGAL_UPDATED);

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: homeNewest, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/categories`, lastModified: categoriesNewest, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/blog`, lastModified: blogsNewest, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/jobs`, lastModified: jobsNewest, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/terms`, lastModified: legalUpdated, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/privacy`, lastModified: maxDate([legalUpdated.toISOString(), PRIVACY_UPDATED.toISOString()], PRIVACY_UPDATED), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/disclaimer`, lastModified: legalUpdated, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/about`, lastModified: ABOUT_UPDATED, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/editorial-policy`, lastModified: EDITORIAL_UPDATED, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/contact`, lastModified: CONTACT_UPDATED, changeFrequency: 'yearly', priority: 0.4 },
  ];

  // A category only belongs in the sitemap if it has at least one visible subject with MCQs
  // (same rule as the /categories list, so the two counts match). Skipped if the stats call failed.
  const liveParents = new Set(
    subjectRows
      .filter((sub) => sub.parent_id && !hiddenIds.has(sub.id) && (!statsOk || nonEmpty.has(sub.id)))
      .map((sub) => sub.parent_id as string),
  );
  const categoryPages: MetadataRoute.Sitemap = parentRows.filter((cat) => !hiddenIds.has(cat.id) && (!statsOk || liveParents.has(cat.id))).map((cat) => ({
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

  // The misspelled Chromebook slug only redirects to the corrected article (next.config.ts); it never belongs in the sitemap.
  const SITEMAP_SKIP = new Set(['pm-youth-chromebook-scheme-criterta-2026']);
  const blogPages: MetadataRoute.Sitemap = (blogsResult.data || []).filter((blog) => !SITEMAP_SKIP.has(blog.slug)).map((blog) => ({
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