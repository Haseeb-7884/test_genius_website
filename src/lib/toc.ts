// "On this page" for long articles: gives every H2 / H3 an id and returns a contents list.
// Pure string work on the article HTML, so it runs on the server and Google sees the links.

export interface TocItem { id: string; text: string; level: 2 | 3 }

const slugify = (t: string) =>
  t.toLowerCase().replace(/&[a-z]+;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'section';

export function buildToc(html: string): { html: string; items: TocItem[] } {
  if (!html) return { html, items: [] };
  const items: TocItem[] = [];
  const used = new Set<string>();
  const out = html.replace(/<(h[23])\b([^>]*)>([\s\S]*?)<\/\1>/gi, (m: string, tag: string, attrs: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').trim();
    if (!text) return m;
    const existing = /\sid\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1];
    let id = existing || slugify(text);
    if (!existing) { let n = 2; const base = id; while (used.has(id)) id = `${base}-${n++}`; }
    used.add(id);
    items.push({ id, text, level: tag.toLowerCase() === 'h2' ? 2 : 3 });
    return existing ? m : `<${tag}${attrs} id="${id}">${inner}</${tag}>`;
  });
  return { html: out, items };
}
