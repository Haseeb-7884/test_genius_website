import { NextResponse } from 'next/server';
import { notExpiredFilter } from '../../../lib/jobExpiry';
import { createClient } from '../../../lib/supabase/public';
import { memoCached } from '../../../lib/memoryCache';

// Small list of every public subject, category, article and job (titles only).
// The browser searches it locally, so typing in the search box costs no server
// work. The server keeps the built list for 10 minutes, so the database is read about 6 times an hour.
// t: c = category, s = subject, b = article, j = job.
async function buildIndex() {
  const supabase = await createClient();
  // Categories and subjects together are more rows than one request returns, so they are read in pages
  // (the next page starts after the rows actually received).
  const loadCats = async () => {
    const rows: { id: string; name: string; slug: string; parent_id: string | null; is_hidden: boolean | null }[] = [];
    for (let from = 0, guard = 0; guard < 200; guard++) {
      const { data, error } = await supabase.from('categories').select('id, name, slug, parent_id, is_hidden').order('id').range(from, from + 999);
      if (error || !data || data.length === 0) break;
      rows.push(...(data as typeof rows));
      from += data.length;
    }
    return { data: rows };
  };
  const [cats, blogs, jobs] = await Promise.all([
    loadCats(),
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

  return items;
}

export async function GET() {
  const items = await memoCached('search-index', 10 * 60 * 1000, buildIndex);
  return NextResponse.json(items, { headers: { 'Cache-Control': 'public, max-age=600' } });
}
