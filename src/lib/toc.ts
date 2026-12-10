// "On this page" for long articles: gives every H2 / H3 an id and returns a contents list.
// Pure string work on the article HTML, so it runs on the server and Google sees the links.

export interface TocItem { id: string; text: string; level: 2 | 3 }

const slugify = (t: string) =>
  t.toLowerCase().replace(/&[a-z]+;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'section';

// Many articles are written with section titles as short stand-alone lines ending in a colon
// ("Eligibility in detail:", "Documents to send:") instead of real headings. When an article has
// fewer than 3 real H2/H3 headings, such lines are turned into H2s (colon dropped), which gives the
// article real structure and lets the contents list appear. Well-structured articles are untouched.
export function promoteLabelHeadings(html: string): string {
  if (!html) return html;
  const realHeadings = (html.match(/<h[23]\b/gi) || []).length;
  if (realHeadings >= 3) return html;
  return html.replace(/<p\b[^>]*>([\s\S]*?)<\/p>(?=(\s*<(?:ul|ol)\b)?)/gi, (m: string, inner: string, beforeList?: string) => {
    // A line that leads straight into a bullet list ("You agree not to:") is an intro, not a heading.
    if (beforeList) return m;
    if (/<br\s*\/?>|<(?:img|a|ul|ol|table)\b/i.test(inner)) return m;
    const text = inner.replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').trim();
    // A label line: short, ends with ":", and not a sentence (no full stop before the colon).
    if (text.length < 3 || text.length > 80 || !text.endsWith(':') || /[.!?]\s/.test(text)) return m;
    const title = inner.replace(/:\s*((?:<\/[a-z]+>\s*)*)$/i, '$1').trim();
    return `<h2>${title}</h2>`;
  });
}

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
