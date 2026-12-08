// Turns the legal text saved in the portal (Admin → Site Settings) into sections, so it can be shown
// with the same card layout as the built-in pages. Works for plain text ("1. Title" lines and "- " bullets)
// and for HTML that uses <h2> headings. Input must already be sanitised.

export interface ParsedSection { id: string; title: string; html: string }
export interface ParsedLegal { intro: string; sections: ParsedSection[] }

const slug = (s: string) => s.toLowerCase().replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section';
const stripNumber = (t: string) => t.replace(/^\s*\d{1,2}[.)]\s+/, '').replace(/<[^>]+>/g, '').trim();

function textBlocksToHtml(lines: string[]): string {
  // lines: non-empty trimmed lines of one section body, '' = paragraph break
  let out = '';
  let para: string[] = [];
  let bullets: string[] = [];
  const flushPara = () => { if (para.length) { out += `<p>${para.join(' ')}</p>`; para = []; } };
  const flushBullets = () => { if (bullets.length) { out += `<ul>${bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`; bullets = []; } };
  for (const line of lines) {
    if (line === '') { flushPara(); flushBullets(); continue; }
    const m = line.match(/^[-•*]\s+(.*)$/);
    if (m) { flushPara(); bullets.push(m[1]); } else { flushBullets(); para.push(line); }
  }
  flushPara(); flushBullets();
  return out;
}

export function parseLegalHtml(html: string): ParsedLegal | null {
  const src = html.trim();
  if (!src) return null;

  // Case 1: real <h2> headings.
  if (/<h2[\s>]/i.test(src)) {
    const parts = src.split(/<h2[^>]*>([\s\S]*?)<\/h2>/i); // [intro, title1, body1, title2, body2 ...]
    const sections: ParsedSection[] = [];
    for (let i = 1; i < parts.length; i += 2) {
      const title = stripNumber(parts[i]);
      if (title) sections.push({ id: slug(title), title, html: (parts[i + 1] || '').trim() });
    }
    return sections.length ? { intro: parts[0].trim(), sections } : null;
  }

  // Case 2: plain text (possibly wrapped in <p>/<br>): keep links, drop other tags.
  const text = src
    .replace(/\r/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|ul|ol)>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<(?!\/?a\b)[^>]+>/gi, '');
  const lines = text.split('\n').map((l) => l.trim());

  let intro: string[] = [];
  const sections: { title: string; lines: string[] }[] = [];
  let cur: { title: string; lines: string[] } | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const prevBlank = i === 0 || lines[i - 1] === '';
    const nextBlank = i === lines.length - 1 || lines[i + 1] === '';
    const h = line.match(/^(\d{1,2})[.)]\s+(.{2,80})$/);
    if (h && prevBlank && nextBlank && !/[.:;]$/.test(h[2])) {
      cur = { title: h[2].trim(), lines: [] };
      sections.push(cur);
    } else if (cur) cur.lines.push(line);
    else intro.push(line);
  }
  if (!sections.length) return null;
  return {
    intro: textBlocksToHtml(intro),
    sections: sections.map((s) => ({ id: slug(s.title), title: s.title, html: textBlocksToHtml(s.lines) })),
  };
}
