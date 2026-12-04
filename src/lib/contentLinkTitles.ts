import { createClient } from './supabase/public';

// A card made from a pasted address starts with a title worked out from the address
// ("Computer Operator"). This swaps in the page's real title (job title, article headline, subject or
// category name). If anything cannot be looked up, the worked-out title simply stays.
const CARD_RE = /<a class="tg-linkcard" href="([^"]*)" data-kind="(job|article|category|subject)" data-slug="([^"]*)" data-auto="1">([\s\S]*?<span class="tg-linkcard-title">)([\s\S]*?)(<\/span>)/g;

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function withRealTitles(html: string): Promise<string> {
  if (!html || !html.includes('data-auto="1"')) return html;
  try {
    const wanted: Record<string, Set<string>> = { job: new Set(), article: new Set(), category: new Set(), subject: new Set() };
    for (const m of html.matchAll(CARD_RE)) wanted[m[2]].add(m[3]);

    const supabase = await createClient();
    const titles: Record<string, Map<string, string>> = { job: new Map(), article: new Map(), category: new Map(), subject: new Map() };

    const tasks: PromiseLike<unknown>[] = [];
    if (wanted.job.size) {
      tasks.push(supabase.from('jobs').select('slug, title').in('slug', [...wanted.job]).then(({ data }) => {
        for (const r of data || []) titles.job.set(r.slug, r.title);
      }));
    }
    if (wanted.article.size) {
      tasks.push(supabase.from('blogs').select('slug, title').in('slug', [...wanted.article]).then(({ data }) => {
        for (const r of data || []) titles.article.set(r.slug, r.title);
      }));
    }
    const catSlugs = [...wanted.category, ...wanted.subject];
    if (catSlugs.length) {
      tasks.push(supabase.from('categories').select('slug, name').in('slug', catSlugs).then(({ data }) => {
        for (const r of data || []) { titles.category.set(r.slug, r.name); titles.subject.set(r.slug, r.name); }
      }));
    }
    await Promise.all(tasks);

    return html.replace(CARD_RE, (full, href: string, kind: string, slug: string, before: string, current: string, close: string) => {
      const real = titles[kind]?.get(slug);
      // data-auto is dropped either way so a card is never resolved twice.
      return `<a class="tg-linkcard" href="${href}">${before}${real ? esc(real) : current}${close}`;
    });
  } catch {
    return html.replace(/ data-kind="[^"]*" data-slug="[^"]*" data-auto="1"/g, '');
  }
}
