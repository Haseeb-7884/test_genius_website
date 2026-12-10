// Fast, reliable images.
//
// Article/job images live on Cloudinary, which can resize and compress on its
// own CDN. Sending them through the site's own image optimizer was slow
// (every first view was resized by the server) and failed for pictures hosted
// anywhere else. These helpers point straight at Cloudinary with a right-sized,
// compressed version (f_auto = WebP/AVIF when supported, q_auto = smart quality).
import { autolinkHtml, internalLinkCards } from './contentLinks';
import { cleanContentHtml } from './contentClean';
import { cleanEditorLeftovers } from './cleanContent';

const CLD = /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/;

export const isCloudinary = (url?: string | null): boolean => !!url && CLD.test(url);

/** Cloudinary URL resized to at most `w` pixels wide. Other URLs are returned unchanged. */
export function cldUrl(url: string, w: number): string {
  const m = CLD.exec(url);
  if (!m) return url;
  const rest = m[2].replace(/^(?:[a-z]{1,3}_[^/]+\/)+/, ''); // drop any existing resize step
  return `${m[1]}f_auto,q_auto,c_limit,w_${w}/${rest}`;
}

export function cldSrcSet(url: string, widths: number[]): string | undefined {
  if (!isCloudinary(url)) return undefined;
  return widths.map((w) => `${cldUrl(url, w)} ${w}w`).join(', ');
}

const norm = (t: string) => t.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/[^a-z0-9]+/gi, ' ').trim().toLowerCase();

/**
 * Article/job HTML, cleaned for SEO and speed:
 *  - a page must have exactly ONE <h1> (the title). A first <h1> that repeats the title is
 *    removed; any other <h1> in the text becomes an <h2>.
 *  - Cloudinary images are resized and lazy-loaded.
 */
export function optimizeContentHtml(html: string, pageTitle?: string): string {
  if (!html) return html;
  // Parts of the portal's editor page that ended up inside the text are removed first (see cleanContent.ts),
  // then pasted fonts/sizes/colours, so every post follows the site's own style (see contentClean.ts).
  let out = cleanContentHtml(cleanEditorLeftovers(html));
  if (pageTitle) {
    out = out.replace(/^\s*(?:<p>\s*<\/p>\s*)*<h1\b[^>]*>([\s\S]*?)<\/h1>/i, (m, inner: string) => (norm(inner) === norm(pageTitle) ? '' : m));
  }
  // The page title is the only real H1. A "Heading 1" in the text is still shown at heading-1 size,
  // but as an <h2 class="tg-as-h1">.
  out = out
    .replace(/<h1\b([^>]*)>/gi, (_m, attrs: string) => `<h2 class="tg-as-h1"${attrs.replace(/\sclass\s*=\s*("[^"]*"|'[^']*')/i, '')}>`)
    .replace(/<\/h1>/gi, '</h2>');
  // Plain-text web addresses become links; a lone link to our own job/article/category/subject becomes a card.
  out = internalLinkCards(autolinkHtml(out));
  out = wrapTables(out);
  return out.replace(/<img\b([^>]*?)>/gi, (tag, attrs: string) => {
    let a = attrs;
    a = a.replace(/\bsrc=(["'])(.*?)\1/i, (_m, q: string, src: string) => `src=${q}${isCloudinary(src) ? cldUrl(src, 1000) : src}${q}`);
    if (!/\bloading=/i.test(a)) a += ' loading="lazy"';
    if (!/\bdecoding=/i.test(a)) a += ' decoding="async"';
    return `<img${a}>`;
  });
}

// Tables pasted into the editor come with fixed widths, inline styles and no
// borders. Strip those and wrap each table in a scrollable, styled container
// (styles live in globals.css under .tg-table-wrap).
function wrapTables(html: string): string {
  return html.replace(/<table\b[\s\S]*?<\/table>/gi, (table) => {
    const firstRow = /<tr\b[\s\S]*?<\/tr>/i.exec(table)?.[0] || '';
    const cols = (firstRow.match(/<t[hd]\b/gi) || []).length;
    const cleaned = table
      .replace(/<colgroup[\s\S]*?<\/colgroup>/gi, '')
      .replace(/<(table|thead|tbody|tfoot|tr|th|td|col)\b([^>]*)>/gi, (_m, tag: string, attrs: string) =>
        `<${tag}${attrs.replace(/\s(?:style|width|height|bgcolor|border|cellpadding|cellspacing)=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')}>`);
    return `<div class="tg-table-wrap${cols > 3 ? ' tg-table-wide' : ''}">${cleaned}</div>`;
  });
}
