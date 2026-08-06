import type { MetadataRoute } from 'next';
// Public client, not the cookie-aware one — sitemap.xml is pure public data
// with no visitor-specific content, and cookies() would force this to
// regenerate on every crawl request instead of being cached.
import { createClient } from '../lib/supabase/public';

// Dynamically includes every published blog post, job posting, and category
// — not just the static top-level pages. This is what actually helps Google
// discover and index individual content pages, not just list pages.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://testgenius.pk';
  const supabase = await createClient();

  const [categoriesResult, blogsResult, jobsResult] = await Promise.all([
    supabase.from('categories').select('id, parent_id').is('parent_id', null),
    supabase.from('blogs').select('slug, updated_at').eq('is_published', true),
    supabase.from('jobs').select('slug, updated_at').eq('is_published', true),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/categories`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/blog`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/jobs`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/disclaimer`, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const categoryPages: MetadataRoute.Sitemap = (categoriesResult.data || []).map((cat) => ({
    url: `${baseUrl}/categories/${cat.id}`,
    changeFrequency: 'weekly',
    priority: 0.7,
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

  return [...staticPages, ...categoryPages, ...blogPages, ...jobPages];
}