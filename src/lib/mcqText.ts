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

// Unique, data-driven "study guide" text for a subject page (different for every subject because it is
// built from that subject's own counts, difficulty mix and real sample questions — no shared boilerplate).
export function subjectGuide(opts: { name: string; parent?: string | null; total: number; easy: number; medium: number; hard: number; sampleQuestions: string[] }) {
  const { name, parent, total, easy, medium, hard } = opts;
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);
  const mix: string[] = [];
  if (easy > 0) mix.push(`${pct(easy)}% easy`);
  if (medium > 0) mix.push(`${pct(medium)}% medium`);
  if (hard > 0) mix.push(`${pct(hard)}% hard`);
  const level = hard >= medium && hard >= easy && hard > 0
    ? 'This set leans towards harder questions, so it suits candidates who already know the basics and want exam-level practice.'
    : easy >= medium && easy > 0
      ? 'This set leans towards easier questions, which makes it a comfortable starting point before moving on to harder material.'
      : medium > 0
        ? 'This set is built mostly from medium-level questions, a good middle ground between warm-up and exam pressure.'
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
