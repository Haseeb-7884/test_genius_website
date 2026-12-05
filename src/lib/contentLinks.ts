// Link handling for article and job text written in the admin editor.
//   1. autolinkHtml: a web address typed or pasted as plain text becomes a real, clickable link.
//   2. internalLinkCards: a link to one of OUR OWN pages (job, article, category, subject) that stands
//      alone on its line is shown as a prominent card instead of a plain link. A link inside a
//      sentence stays an ordinary link.
// Both run on the server when the page is built, so existing content is fixed too, with no re-saving.

const SITE_HOST = 'testgenius.pk';

// Address typed as text: https://..., www....  or testgenius.pk/...  (the leading group keeps e-mail addresses out).
const URL_RE = /(^|[\s>(])((?:https?:\/\/|www\.)[^\s<>"']+|testgenius\.pk(?:\/[^\s<>"']*)?)/gi;

function esc(s: string): string {
  return s.replace(/&(?!(?:[a-z]+|#\d+);)/gi, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

/** The path of a link that points at this website, or null for any other address. */
export function internalPath(href: string): string | null {
  const m = href.trim().match(/^(?:https?:\/\/(?:www\.)?testgenius\.pk)?(\/[^?#]*)?(?:[?#].*)?$/i);
  if (!m) return null;
  const path = m[1] || '/';
  if (path.startsWith('//')) return null;
  return path;
}

export function autolinkHtml(html: string): string {
  if (!html || !/(https?:\/\/|www\.|testgenius\.pk)/i.test(html)) return html;
  const parts = html.split(/(<[^>]+>)/);
  let skip = 0; // inside <a>, <pre>, <code>: leave the text alone
  return parts.map((part) => {
    if (part.startsWith('<')) {
      const open = /^<\s*(a|pre|code)\b/i.test(part);
      const close = /^<\s*\/\s*(a|pre|code)\s*>/i.test(part);
      if (open && !/\/\s*>$/.test(part)) skip++;
      if (close && skip > 0) skip--;
      return part;
    }
    if (skip > 0) return part;
    return part.replace(URL_RE, (_m, lead: string, found: string) => {
      let url = found;
      let tail = '';
      const cut = url.search(/&nbsp;|&lt;|&gt;/i);
      if (cut > -1) { tail = url.slice(cut); url = url.slice(0, cut); }
      const trailing = url.match(/[.,;:!?)\]}]+$/);
      if (trailing) { tail = trailing[0] + tail; url = url.slice(0, -trailing[0].length); }
      if (!url) return lead + found;
      const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      const own = internalPath(href) !== null;
      return `${lead}<a href="${esc(href)}"${own ? '' : ' target="_blank" rel="noopener"'}>${url}</a>${tail}`;
    });
  }).join('');
}

const KINDS: { re: RegExp; label: string; go: string }[] = [
  { re: /^\/jobs(\/|$)/i, label: 'Job', go: 'View job' },
  { re: /^\/blog(\/|$)/i, label: 'Article', go: 'Read article' },
  { re: /^\/categories(\/|$)/i, label: 'Category', go: 'Explore' },
  { re: /^\/subject(\/|$)/i, label: 'Subject', go: 'Practice MCQs' },
];

const ACRONYMS = new Set(['nts', 'css', 'ppsc', 'fpsc', 'spsc', 'kpsc', 'bpsc', 'psca', 'bise', 'mcq', 'mcqs', 'pco', 'fia', 'fbr', 'ssc', 'hssc', 'gk', 'it', 'ai', 'pk', 'usa', 'uk', 'cpec', 'sst', 'ets', 'pms', 'nat', 'gat', 'mdcat', 'ecat', 'cat', 'lat']);

/** "psca-police-officer-2026" -> "PSCA Police Officer 2026" (the page's real title replaces this when it can be looked up). */
function titleFromSlug(slug: string): string {
  const words = slug.split(/[-_]+/).filter(Boolean);
  // A trailing "-2" is only a duplicate-name suffix, not part of the title.
  if (words.length > 1 && /^\d{1,2}$/.test(words[words.length - 1])) words.pop();
  return words.map((w) => (ACRONYMS.has(w.toLowerCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(' ') || 'Open page';
}

/** The card for one <a>…</a>, or null when it does not point at one of our job/article/category/subject pages. */
function cardFor(anchor: string): string | null {
  if (/class\s*=\s*["'][^"']*tg-linkcard/i.test(anchor)) return null;
  const hrefMatch = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(anchor);
  const href = (hrefMatch?.[1] ?? hrefMatch?.[2] ?? '').replace(/&amp;/g, '&');
  const path = href ? internalPath(href) : null;
  if (!path) return null;
  const kind = KINDS.find((k) => k.re.test(path));
  if (!kind) return null;

  // /jobs/<slug>, /blog/<slug>, /categories/<slug>, /subject/<slug>[/practice]
  const slug = path.split('/').filter(Boolean)[1] || '';
  let text = anchor.replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').trim();
  // The admin pasted only the address: the card title is looked up from the page itself (see contentLinkTitles.ts).
  // A sentence that also contains the address ("Our listing is here: https://…"): keep the sentence, drop the address.
  if (!/^(https?:\/\/|www\.|testgenius\.pk)/i.test(text)) {
    text = text.replace(/(?:https?:\/\/|www\.|testgenius\.pk)\S*/gi, '').replace(/[\s:–—-]+$/, '').replace(/\s{2,}/g, ' ').trim();
  }
  const auto = !text || /^(https?:\/\/|www\.|testgenius\.pk)/i.test(text) || text.startsWith('/');
  if (auto) text = esc(slug ? titleFromSlug(slug) : kind.label);
  const target = href.startsWith('/') ? href : path + (href.match(/[?#].*$/)?.[0] || '');
  const data = auto && slug ? ` data-kind="${kind.label.toLowerCase()}" data-slug="${esc(slug)}" data-auto="1"` : '';
  return `<a class="tg-linkcard" href="${esc(target)}"${data}><span class="tg-linkcard-kind">${kind.label}</span><span class="tg-linkcard-title">${text}</span><span class="tg-linkcard-go">${kind.go} &rarr;</span></a>`;
}

/** Whether a link's visible text is just a web address (the admin pasted the address itself). */
function isAddressText(anchor: string): boolean {
  const text = anchor.replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').trim();
  return /^(https?:\/\/|www\.|testgenius\.pk)/i.test(text);
}

// A link that sits alone between two block boundaries or <br> line breaks (older articles often have
// links that are not wrapped in <p> or <div>).
const ORPHAN_RE = /(^|<\/(?:p|div|h[1-6]|blockquote|ul|ol)>|<br\s*\/?>)(\s*)(<a\b[^>]*>[\s\S]*?<\/a>)((?:\s|&nbsp;)*)(?=$|<br\s*\/?>|<(?:p|div|h[1-6]|blockquote|ul|ol)\b)/gi;

/** Turns a lone link to our own job / article / category / subject into a card. */
export function internalLinkCards(html: string): string {
  if (!html || !/<a\b/i.test(html)) return html;
  // Tables keep their links as they are.
  const tables: string[] = [];
  const safe = html.replace(/<table\b[\s\S]*?<\/table>/gi, (t) => { tables.push(t); return `\u0000T${tables.length - 1}\u0000`; });

  let converted = safe.replace(/<(p|div)\b[^>]*>((?:(?!<(?:p|div)\b)[\s\S])*?)<\/\1>/gi, (full: string, _tag: string, inner: string) => {
    const anchors = inner.match(/<a\b[^>]*>[\s\S]*?<\/a>/gi);
    if (!anchors || anchors.length !== 1) return full;
    const anchor = anchors[0];
    // Anything else on the line (words, not just spaces) means it is a link inside a sentence.
    const rest = inner.replace(anchor, '').replace(/<[^>]+>/g, '').replace(/&nbsp;|\s/gi, '');
    if (rest) return full;
    return cardFor(anchor) ?? full;
  });

  converted = converted.replace(ORPHAN_RE, (full: string, lead: string, space: string, anchor: string, _after: string) => {
    const card = cardFor(anchor);
    return card ? `${lead}${space}${card}` : full;
  });

  // A pasted address in the middle of a sentence (shown as the address itself) also becomes a card.
  // A link with real words as its text ("read our prep guide") stays an ordinary link.
  converted = converted.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, (anchor: string) => (isAddressText(anchor) ? cardFor(anchor) ?? anchor : anchor));

  return converted.replace(/\u0000T(\d+)\u0000/g, (_m, i: string) => tables[Number(i)]);
}
