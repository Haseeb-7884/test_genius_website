// Tidies article / job HTML when a page is built, so old and new posts share one look.
// Text copied from Word, Google Docs or other websites carries its own fonts, sizes, colours and
// spacing. Those inline styles fight the site design and make posts look different from each other.
// This keeps only text alignment and removes the rest. The text, headings, lists, links, images and
// tables themselves are never touched.

const KEEP_STYLES = new Set(['text-align']);

function cleanStyleAttr(value: string): string {
  const kept = value
    .split(';')
    .map((d) => d.trim())
    .filter((d) => {
      const prop = d.split(':')[0]?.trim().toLowerCase();
      return !!prop && KEEP_STYLES.has(prop);
    });
  return kept.join('; ');
}

// ── Text typed as "a | b | c" lines becomes a real table ───────────────────────
const lineText = (s: string) => s.replace(/<[^>]*>/g, '').replace(/&nbsp;| /gi, ' ').trim();
const pipeCount = (s: string) => (lineText(s).match(/\|/g) || []).length;
const isPipeLine = (s: string) => pipeCount(s) >= 2;

function pipeTable(lines: string[]): string {
  const rows = lines.filter((l) => !/^[\s|:\-–—]+$/.test(lineText(l)) || !/-/.test(lineText(l))).map((l) => {
    const cells = lineText(l).split('|').map((c) => c.trim());
    if (cells[0] === '') cells.shift();
    if (cells.length && cells[cells.length - 1] === '') cells.pop();
    return cells;
  });
  const cols = Math.max(...rows.map((r) => r.length));
  const cell = (tag: string, v: string) => `<${tag}>${v}</${tag}>`;
  const tr = (r: string[], tag: string) => `<tr>${Array.from({ length: cols }, (_, i) => cell(tag, r[i] ?? '')).join('')}</tr>`;
  return `<table><thead>${tr(rows[0], 'th')}</thead><tbody>${rows.slice(1).map((r) => tr(r, 'td')).join('')}</tbody></table>`;
}

function pipeTables(html: string): string {
  if (!html.includes('|')) return html;
  // 1) Several blocks in a row, each one a "a | b | c" line.
  let out = html.replace(/(?:<(p|div)\b[^>]*>[^<]*\|[^<]*<\/\1>\s*){3,}/gi, (run: string) => {
    const lines = [...run.matchAll(/<(p|div)\b[^>]*>([^<]*)<\/\1>/gi)].map((m) => m[2]);
    return lines.every(isPipeLine) ? pipeTable(lines) : run;
  });
  // 2) One block whose lines are separated by <br>.
  out = out.replace(/<(p|div)\b[^>]*>((?:(?!<(?:p|div|ul|ol|table|h[1-6])\b)[\s\S])*?)<\/\1>/gi, (m: string, tag: string, inner: string) => {
    if (!/<br|\n/i.test(inner) || !inner.includes('|')) return m;
    const lines = inner.split(/<br\s*\/?>|\r?\n/i);
    const parts: string[] = [];
    let text: string[] = [];
    let run: string[] = [];
    let changed = false;
    const flushText = () => { if (text.join('').trim()) parts.push(`<${tag}>${text.join('<br>')}</${tag}>`); text = []; };
    const flushRun = () => {
      if (run.length >= 3) { flushText(); parts.push(pipeTable(run)); changed = true; } else text.push(...run);
      run = [];
    };
    for (const l of lines) { if (isPipeLine(l)) run.push(l); else { flushRun(); text.push(l); } }
    flushRun();
    flushText();
    return changed ? parts.join('') : m;
  });
  return out;
}

// ── Lines separated only by <br>, and "1. … 2. … 3. …" typed inside one paragraph ─────────────
/** "FAQs: 1. A? B. 2. C? D. 3. E" (plain text, numbered 1, 2, 3 …) -> intro paragraph + ordered list, else null. */
function numberedList(text: string): string | null {
  const re = /(?:^|\s)(\d{1,2})\.\s+(?=[A-Z])/g;
  const marks: { n: number; start: number; end: number }[] = [];
  for (let m = re.exec(text); m; m = re.exec(text)) marks.push({ n: Number(m[1]), start: m.index, end: m.index + m[0].length });
  // Keep the first run that counts 1, 2, 3 …
  const first = marks.findIndex((m) => m.n === 1);
  if (first < 0) return null;
  const run: typeof marks = [];
  for (let i = first; i < marks.length && marks[i].n === run.length + 1; i++) run.push(marks[i]);
  if (run.length < 3) return null;
  const intro = text.slice(0, run[0].start).trim();
  const items = run.map((m, i) => text.slice(m.end, i + 1 < run.length ? run[i + 1].start : text.length).trim());
  return `${intro ? `<p>${intro}</p>` : ''}<ol>${items.map((t) => `<li>${t}</li>`).join('')}</ol>`;
}

function tidyParagraphs(html: string): string {
  return html.replace(/<(p|div)\b([^>]*)>((?:(?!<(?:p|div|ul|ol|table|h[1-6]|blockquote|pre|a\b))[\s\S])*?)<\/\1>/gi, (m: string, tag: string, attrs: string, inner: string) => {
    if (/class\s*=/i.test(attrs)) return m;
    // Separate lines inside one block become separate paragraphs (a single <br> has no gap between lines).
    if (/<br/i.test(inner)) {
      const parts = inner.split(/(?:\s*<br\s*\/?>\s*)+/i).filter((p) => p.replace(/<[^>]*>|&nbsp;|\s/gi, ''));
      if (parts.length > 1) return parts.map((p) => `<p${attrs}>${p}</p>`).join('');
      return m;
    }
    if (!/</.test(inner)) return numberedList(inner) ?? m;
    return m;
  });
}

export function cleanContentHtml(html: string): string {
  if (!html) return html;
  let out = html;

  // Text with no HTML at all (typed straight into a plain box): every line is its own paragraph.
  if (!/<(p|div|br|ul|ol|h[1-6]|table)\b/i.test(out)) {
    out = out.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => `<p>${l}</p>`).join('');
  }

  // Word / editor leftovers.
  out = out.replace(/<!--[\s\S]*?-->/g, '');
  out = out.replace(/<\/?o:p[^>]*>/gi, '');
  out = out.replace(/<\/?font\b[^>]*>/gi, '');
  out = out.replace(/<meta\b[^>]*>/gi, '');

  // Inline styles: keep text-align only. Word classes (MsoNormal ...) are dropped.
  out = out.replace(/<([a-z][a-z0-9]*)\b([^>]*)>/gi, (tag: string, name: string, attrs: string) => {
    if (!attrs || (!/\sstyle\s*=/i.test(attrs) && !/\sclass\s*=/i.test(attrs))) return tag;
    let a = attrs.replace(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/i, (_m, _q: string, dq: string | undefined, sq: string | undefined) => {
      const cleaned = cleanStyleAttr(dq ?? sq ?? '');
      return cleaned ? ` style="${cleaned}"` : '';
    });
    a = a.replace(/\sclass\s*=\s*("([^"]*)"|'([^']*)')/i, (_m, _q: string, dq: string | undefined, sq: string | undefined) => {
      const kept = (dq ?? sq ?? '').split(/\s+/).filter((c) => c && !/^Mso/i.test(c));
      return kept.length ? ` class="${kept.join(' ')}"` : '';
    });
    return `<${name}${a}>`;
  });

  // Empty paragraphs and stacks of line breaks only add random gaps.
  // Blocks holding nothing visible (spaces, &nbsp;, <br>, empty spans) are removed; run twice for nested ones.
  const EMPTY_BLOCK = /<(p|div|h[1-6])\b[^>]*>((?:(?!<(?:p|div|h[1-6]|ul|ol|li|table|img|iframe|hr|video|a|blockquote|pre)\b)[\s\S])*?)<\/\1>/gi;
  const dropEmpty = (_m: string, _t: string, inner: string) =>
    inner.replace(/<[^>]*>|&nbsp;|&#160;| |\s/gi, '') === '' ? '' : _m;
  out = out.replace(EMPTY_BLOCK, dropEmpty).replace(EMPTY_BLOCK, dropEmpty);
  // Line breaks sitting right next to a block (heading, paragraph, list …) only add extra gaps.
  const BLOCK = '(?:p|div|h[1-6]|ul|ol|li|table|blockquote|pre|hr)';
  out = out.replace(new RegExp(`(<\\/?${BLOCK}\\b[^>]*>)\\s*(?:<br\\s*\\/?>\\s*)+`, 'gi'), '$1');
  out = out.replace(new RegExp(`(?:\\s*<br\\s*\\/?>)+\\s*(<\\/?${BLOCK}\\b)`, 'gi'), '$1');
  out = out.replace(/(?:<br\s*\/?>\s*){3,}/gi, '<br><br>');
  return tidyParagraphs(pipeTables(out));
}
