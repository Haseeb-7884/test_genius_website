// Helpers that turn admin-written content into clean, search-engine-friendly
// <title> and meta description text. Used by the article and job pages so a
// post is SEO-safe even if the admin left the SEO fields empty or too long.

const BRAND = ' | TestGenius';
const ENTITIES: Record<string, string> = {
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&nbsp;': ' ',
  '&ndash;': '-', '&mdash;': ' - ', '&rsquo;': '’', '&lsquo;': '‘', '&ldquo;': '“', '&rdquo;': '”',
};

// HTML -> plain text: tags removed, entities decoded (&amp; -> &), spaces collapsed.
export function plainText(html: string | null | undefined): string {
  return (html || '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(amp|lt|gt|quot|apos|nbsp|ndash|mdash|rsquo|lsquo|ldquo|rdquo|#39);/g, (m) => ENTITIES[m] ?? m)
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

// Meta description: ≤155 characters, cut on a whole word (never mid-word like
// "...deadline: 9 November 202"), ends at a sentence end when one is close.
export function metaDescription(text: string | null | undefined, max = 155): string {
  const t = plainText(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  if (sentenceEnd >= 90) return cut.slice(0, sentenceEnd + 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 60 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:–—-]+$/, '') + '…';
}

// Page <title> for Next's metadata. The site template appends " | TestGenius"
// (13 characters). Google shows ~60 characters, so: if title + brand fits, keep
// the brand; otherwise drop the brand and trim the title itself on a whole word.
export function pageTitle(title: string): string | { absolute: string } {
  const t = plainText(title);
  if (t.length + BRAND.length <= 60) return t;
  if (t.length <= 60) return { absolute: t };
  const cut = t.slice(0, 60);
  const lastSpace = cut.lastIndexOf(' ');
  return { absolute: (lastSpace > 30 ? cut.slice(0, lastSpace) : cut).replace(/[\s,:;&–—-]+$/, '') };
}
