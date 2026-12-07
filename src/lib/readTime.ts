// "N min read" label. A stored value that is missing or implausible (over 45 minutes would mean a
// ~9,000-word article) is hidden rather than shown as a wrong number.
export function readTimeLabel(minutes: number | null | undefined): string {
  const m = Number(minutes);
  return Number.isFinite(m) && m >= 1 && m <= 45 ? `${Math.round(m)} min read` : '';
}
