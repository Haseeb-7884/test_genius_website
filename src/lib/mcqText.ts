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
