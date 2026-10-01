import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../../lib/auth/portalUser';

// ── Phase 4b: mirrors fetchMyBlogActivity() in the portal's src/lib/analyticsDb.ts
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

interface ViewRow { blog_id: string; viewed_at: string }
interface BlogRow { id: string; title: string; slug: string }

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const url = new URL(req.url);
  const recentLimit = Number(url.searchParams.get('recentLimit') || '5');

  const supabase = createAdminClient();
  const { data: rawViews, error } = await supabase
    .from('blog_views')
    .select('blog_id, viewed_at')
    .eq('user_id', auth.sub)
    .order('viewed_at', { ascending: false });

  if (error) {
    console.error('[portal/blogs/my-activity GET] failed:', error);
    return corsJson(req, { error: 'Could not load blog activity.' }, { status: 500 });
  }
  if (!rawViews || rawViews.length === 0) {
    return corsJson(req, { recent: [], uniqueCount: 0 });
  }

  const uniqueBlogIds = Array.from(new Set((rawViews as ViewRow[]).map((v) => v.blog_id)));
  const { data: blogs, error: blogsError } = await supabase
    .from('blogs')
    .select('id, title, slug')
    .in('id', uniqueBlogIds);

  if (blogsError || !blogs) {
    console.error('[portal/blogs/my-activity GET] blogs lookup failed:', blogsError);
    return corsJson(req, { recent: [], uniqueCount: uniqueBlogIds.length });
  }

  const blogMap = new Map<string, BlogRow>((blogs as BlogRow[]).map((b) => [b.id, b]));
  const seen = new Set<string>();
  const recent: { blogId: string; blogTitle: string; blogSlug: string; viewedAt: string }[] = [];

  for (const v of rawViews as ViewRow[]) {
    if (seen.has(v.blog_id)) continue;
    const blog = blogMap.get(v.blog_id);
    if (!blog) continue;
    seen.add(v.blog_id);
    recent.push({ blogId: v.blog_id, blogTitle: blog.title, blogSlug: blog.slug, viewedAt: v.viewed_at });
    if (recent.length >= recentLimit) break;
  }

  return corsJson(req, { recent, uniqueCount: uniqueBlogIds.length });
}
