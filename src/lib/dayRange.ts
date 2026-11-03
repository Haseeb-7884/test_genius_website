// "Posts of the day" helpers. Days are Pakistan time (UTC+5, no daylight
// saving), so "today" means the same thing for the admin and every visitor.
// Nothing here is stored — a day's posts are simply the published posts whose
// publish time falls inside that day.

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;

export function todayPKT(): string {
  return new Date(Date.now() + PKT_OFFSET_MS).toISOString().slice(0, 10);
}

/** Returns the date if it is a real YYYY-MM-DD calendar date, else null. */
export function parseDay(value: string): string | null {
  if (!DAY_RE.test(value)) return null;
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) return null;
  return value;
}

/** UTC instants that bound the given Pakistan-time day: [start, end). */
export function dayBounds(day: string): { start: string; end: string } {
  const start = new Date(`${day}T00:00:00+05:00`);
  return { start: start.toISOString(), end: new Date(start.getTime() + 86400000).toISOString() };
}

export function shiftDay(day: string, delta: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function formatDay(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
