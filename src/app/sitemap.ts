import type { MetadataRoute } from 'next';
// Public client, not the cookie-aware one — sitemap.xml is pure public data
// with no visitor-specific content, and cookies() would force this to
// regenerate on every crawl request instead of being cached.
import { createClient } from '../lib/supabase/public';



// Rebuilt at most once an hour, so categories/subjects/blogs/jobs the admin
// adds appear in the sitemap automatically — no redeploy needed.
export const revalidate = 3600;

// Dynamically includes every published blog post, job posting, and category
// — not just the static top-level pages. This is what actually helps Google
// discover and index individual content pages, not just list pages.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const baseUrl = 'https://testgenius.pk';
  const supabase = await createClient();

  const [categoriesResult, subcategoriesResult, blogsResult, jobsResult, statsResult] = await Promise.all([
    supabase.from('categories').select('slug, parent_id, updated_at').is('parent_id', null),
    // /subject/[slug] pages — the actual per-subject MCQ pages, and the pages
    // with the most real, unique, indexable content on the whole site —
    // were missing from this sitemap entirely before this fix. Only
    // categories (parent_id IS NULL) were included, never the subcategories
    // underneath them.
    supabase.from('categories').select('id, slug, parent_id, updated_at').not('parent_id', 'is', null),
    supabase.from('blogs').select('slug, updated_at').eq('is_published', true),
    supabase.from('jobs').select('slug, updated_at').eq('is_published', true),
    supabase.rpc('get_subcategory_mcq_public_stats'),
  ]);
  // Subjects with 0 MCQs are thin pages (noindex) — keep them out of the sitemap.
  const nonEmpty = new Set(((statsResult.data || []) as { subcategory_id: string }[]).map((r) => r.subcategory_id));

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: 'daily', priority: 1 },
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

  const categoryPages: MetadataRoute.Sitemap = (categoriesResult.data || []).map((cat) => ({
    url: `${baseUrl}/categories/${cat.slug}`,
    lastModified: (cat as { updated_at?: string }).updated_at || now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  // Higher priority than category pages — these are where the real,
  // unique MCQ content and stats actually live, one per subject.
  const subjectPages: MetadataRoute.Sitemap = (subcategoriesResult.data || []).filter((sub) => nonEmpty.size === 0 || nonEmpty.has((sub as { id: string }).id)).map((sub) => ({
    url: `${baseUrl}/subject/${sub.slug}`,
    lastModified: (sub as { updated_at?: string }).updated_at || now,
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