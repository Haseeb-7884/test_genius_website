import { NextResponse } from 'next/server';
import { notExpiredFilter } from '../../../lib/jobExpiry';
import { createClient } from '../../../lib/supabase/public';

// Small list of every public subject, category, article and job (titles only).
// The browser searches it locally, so typing in the search box costs no server
// work. The CDN keeps it for 1 hour, so this runs about once an hour.
// t: c = category, s = subject, b = article, j = job.
export async function GET() {
  const supabase = await createClient();
  const [cats, blogs, jobs] = await Promise.all([
    supabase.from('categories').select('id, name, slug, parent_id, is_hidden').limit(2000),
    supabase.from('blogs').select('title, slug').eq('is_published', true).order('published_at', { ascending: false }).limit(1000),
    supabase.from('jobs').select('title, slug, company').eq('is_published', true).or(notExpiredFilter()).order('published_at', { ascending: false }).limit(500),
  ]);

  const hidden = new Set((cats.data || []).filter((c) => c.is_hidden).map((c) => c.id));
  const items: { t: string; n: string; u: string; x?: string }[] = [];
  const parentName = new Map((cats.data || []).map((c) => [c.id, c.name]));
  for (const c of cats.data || []) {
    if (c.is_hidden || (c.parent_id && hidden.has(c.parent_id)) || !c.slug) continue;
    items.push(c.parent_id
      ? { t: 's', n: c.name, u: `/subject/${c.slug}`, x: parentName.get(c.parent_id) }
      : { t: 'c', n: c.name, u: `/categories/${c.slug}` });
  }
  for (const b of blogs.data || []) if (b.slug) items.push({ t: 'b', n: b.title, u: `/blog/${b.slug}` });
  for (const j of jobs.data || []) if (j.slug) items.push({ t: 'j', n: j.title, u: `/jobs/${j.slug}`, x: j.company });

  return NextResponse.json(items, {
    headers: {
      'Cache-Control': 'public, max-age=600',
      'Netlify-CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
