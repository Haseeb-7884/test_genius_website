// A job's "Expires On" is a date (saved as midnight UTC of that date). The job is open through the
// WHOLE of that day in Pakistan time (UTC+5) and closes at 00:00 PKT the next morning, i.e. 19:00 UTC
// on the last date. (Before, it stayed open until 05:00 PKT the next day.)
const CLOSE_AFTER_MS = 19 * 60 * 60 * 1000;

export function notExpiredFilter(): string {
  const cutoff = new Date(Date.now() - CLOSE_AFTER_MS).toISOString();
  return `expires_at.is.null,expires_at.gt.${cutoff}`;
}

// True once the last date has fully passed in Pakistan time.
export function isJobClosed(expiresAt?: string | null): boolean {
  return !!expiresAt && new Date(expiresAt).getTime() <= Date.now() - CLOSE_AFTER_MS;
}
