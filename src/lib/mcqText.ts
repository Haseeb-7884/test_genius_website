// Data-driven wording for MCQ pages: only mention difficulty levels that
// actually exist, so a 10-question all-easy subject never claims "a mix of
// easy, medium & hard".
export function difficultyList(easy: number, medium: number, hard: number): string {
  const parts: string[] = [];
  if (easy > 0) parts.push('easy');
  if (medium > 0) parts.push('medium');
  if (hard > 0) parts.push('hard');
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

// "a mix of easy & medium" / "all easy" / "" (unknown)
export function mixPhrase(easy: number, medium: number, hard: number): string {
  const kinds = [easy, medium, hard].filter((n) => n > 0).length;
  if (kinds === 0) return '';
  const list = difficultyList(easy, medium, hard);
  return kinds === 1 ? `all ${list}` : `a mix of ${list}`;
}

// "easy, medium and hard levels" style clause for About text.
export function levelsClause(easy: number, medium: number, hard: number): string {
  const list = difficultyList(easy, medium, hard);
  return list ? `${list} level questions` : 'questions';
}

// "10 easy, 5 medium" — counts for only the levels that exist.
export function countsList(easy: number, medium: number, hard: number): string {
  const parts: string[] = [];
  if (easy > 0) parts.push(`${easy} easy`);
  if (medium > 0) parts.push(`${medium} medium`);
  if (hard > 0) parts.push(`${hard} hard`);
  return parts.join(', ');
}

/**
 * Whole-number percentages that always add up to exactly 100 (largest-remainder rounding),
 * so a page never shows 99% or 101% in total.
 */
export function percentages(counts: number[]): number[] {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total <= 0) return counts.map(() => 0);
  const exact = counts.map((c) => (c / total) * 100);
  const out = exact.map(Math.floor);
  let left = 100 - out.reduce((a, b) => a + b, 0);
  const order = exact.map((v, i) => ({ i, r: v - Math.floor(v) })).sort((a, b) => b.r - a.r);
  for (const { i } of order) { if (left <= 0) break; if (counts[i] > 0) { out[i] += 1; left -= 1; } }
  return out;
}

/** True for one-line template descriptions ("Practice X MCQs with explanations — free, no signup.") that read the same on every page. */
export function isTemplateMeta(text: string | null | undefined, name: string): boolean {
  if (!text) return true;
  const rest = text.toLowerCase().replace(name.toLowerCase(), '').replace(/\s+/g, ' ').trim();
  return rest.length < 60
    || /^(practi[cs]e|prepare)\s+mcqs\s+with\s+(explanations|answers)/.test(rest)
    || /^prepare\s+with\s+explained\s+mcqs\s+and\s+answers/.test(rest);
}

/** Topics named in a template meta ("… MCQs and answers on A, B, C. Free …"), so they are not lost. */
export function topicsFromMeta(text: string | null | undefined): string {
  if (!text) return '';
  const m = /answers on\s+([^.]{6,140})\./i.exec(text);
  return m ? m[1].trim() : '';
}

/**
 * Meta description for a subject page from its own data. The sentence shape is picked from the slug,
 * so neighbouring pages do not share one frame, and it always names the subject, category and topics.
 */
export function subjectMeta(o: { name: string; slug: string; parent?: string | null; total: number; easy: number; medium: number; hard: number; topics: string }): string {
  const n = o.total.toLocaleString();
  const where = o.parent ? ` (${o.parent})` : '';
  // Keep the first four topics so the whole sentence fits in a search snippet.
  const list = o.topics.split(/,\s*|\s+and\s+/).map((s) => s.trim()).filter(Boolean);
  const topics = list.length > 4 ? `${list.slice(0, 4).join(', ')} and more` : list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}` : list[0] || '';
  const about = topics || `${countsList(o.easy, o.medium, o.hard)} questions`;
  const frames = [
    `${n} ${o.name} MCQs${where} with answers and explanations, covering ${about}. Practise free, no signup.`,
    `Revise ${about} with ${n} ${o.name} MCQs${where}. Every question has a checked answer; free practice online.`,
    `${o.name}${where}: ${n} practice MCQs on ${about}, each with the correct answer. Free and no account needed.`,
    `Test yourself on ${about}: ${n} ${o.name} MCQs${where} with explained answers, free on TestGenius.`,
  ];
  let h = 0;
  for (const ch of o.slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return frames[h % frames.length];
}

/**
 * Removes a "Last updated: 8 December 2026" written inside an intro text. The page already shows its
 * own "Last updated" date above the intro, so a second, different date would confuse readers and Google.
 * Works on plain text and on simple HTML (a paragraph that holds only that line is removed too).
 */
export function stripIntroDate(text: string | null | undefined): string {
  if (!text) return '';
  const date = String.raw`last\s+updated\s*:?\s*(?:\d{1,2}\s+[a-z]+\s+\d{4}|[a-z]+\s+\d{1,2},?\s+\d{4}|\d{4}-\d{2}-\d{2})\.?`;
  return text
    .replace(new RegExp(String.raw`<p[^>]*>\s*` + date + String.raw`\s*</p>`, 'gi'), '')
    .replace(new RegExp(String.raw`\s*` + date, 'gi'), '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/** Meta description cut to 158 characters at a word boundary (never mid-word). */
export function clipMeta(text: string, max = 158): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 80)).replace(/[,;:\s]+$/, '')}…`;
}

/** The topic list a subject intro names ("You will practise A, B and C." / "Core areas are A, B and C."), if any. */
export function topicsFromIntro(intro: string | null | undefined): string {
  if (!intro) return '';
  const m = /(?:you will practi[cs]e|core areas are|topics include|covers)\s+([^.;]{10,160})[.;]/i.exec(intro.replace(/<[^>]+>/g, ' '));
  return m ? m[1].replace(/\s+/g, ' ').trim() : '';
}

// Unique, data-driven "study guide" text for a subject page (different for every subject because it is
// built from that subject's own counts, difficulty mix and real sample questions — no shared boilerplate).
export function subjectGuide(opts: { name: string; parent?: string | null; total: number; easy: number; medium: number; hard: number; sampleQuestions: string[] }) {
  const { name, parent, total, easy, medium, hard } = opts;
  const [pe, pm, ph] = percentages([easy, medium, hard]);
  const mix: string[] = [];
  if (easy > 0) mix.push(`${pe}% easy`);
  if (medium > 0) mix.push(`${pm}% medium`);
  if (hard > 0) mix.push(`${ph}% hard`);
  // Only say a set "leans" one way when that level is clearly the largest (no ties).
  const level = hard > medium && hard > easy
    ? 'This set leans towards harder questions, so it suits candidates who already know the basics and want exam-level practice.'
    : easy > medium && easy > hard
      ? 'This set leans towards easier questions, which makes it a comfortable starting point before moving on to harder material.'
      : medium > easy && medium > hard
        ? 'This set is built mostly from medium-level questions, a good middle ground between warm-up and exam pressure.'
        : total > 0
          ? 'This set has a balanced spread of difficulty levels, so you can warm up and build towards exam-level questions in one place.'
          : '';
  const days = Math.max(1, Math.ceil(total / 25));
  const plan = `With ${total.toLocaleString()} questions, doing about 25 a day would take roughly ${days} day${days === 1 ? '' : 's'} to complete once${days > 14 ? ', so splitting it into weekly targets works best' : ''}.`;
  const samples = opts.sampleQuestions
    .map((q) => q.replace(/\s+/g, ' ').trim())
    .filter((q) => q.length >= 15)
    .slice(0, 3)
    .map((q) => (q.length > 110 ? `${q.slice(0, 107).trimEnd()}…` : q));
  return {
    intro: `${name}${parent ? ` sits in ${parent} and` : ''} currently has ${total.toLocaleString()} practice questions${mix.length ? `: ${mix.join(', ')}` : ''}. ${level}`.trim(),
    plan,
    samples,
  };
}
