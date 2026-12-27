// A job's "Expires On" is a date (saved as midnight UTC of that date). The job is open through the
// WHOLE of that day in Pakistan time (UTC+5) and closes at 00:00 PKT the next morning, i.e. 19:00 UTC
// on the last date. (Before, it stayed open until 05:00 PKT the next day.)
const CLOSE_AFTER_MS = 19 * 60 * 60 * 1000;

export function notExpiredFilter(): string {
  const cutoff = new Date(Date.now() - CLOSE_AFTER_MS).toISOString();
  return `expires_at.is.null,expires_at.gt.${cutoff}`;
}

export type JobStatus = 'open' | 'closing_soon' | 'closed';
const CLOSING_SOON_DAYS = 3;

/**
 * One status for a job everywhere (detail page, listing cards, "More Jobs"): a status set by the
 * editor wins; otherwise it follows the last date (closed after it, "closing soon" in the last 3 days).
 */
export function jobStatus(expiresAt?: string | null, manual?: string | null): JobStatus {
  if (manual === 'closed' || manual === 'expired') return 'closed';
  if (isJobClosed(expiresAt)) return 'closed';
  if (manual === 'closing_soon') return 'closing_soon';
  if (manual === 'open') return 'open';
  if (expiresAt) {
    const closesAt = new Date(expiresAt).getTime() + CLOSE_AFTER_MS;
    if (closesAt - Date.now() <= CLOSING_SOON_DAYS * 24 * 60 * 60 * 1000) return 'closing_soon';
  }
  return 'open';
}

export const JOB_STATUS_LABEL: Record<JobStatus, string> = { open: 'Open', closing_soon: 'Closing soon', closed: 'Closed' };
export const JOB_STATUS_CLASS: Record<JobStatus, string> = {
  open: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  closing_soon: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  closed: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
};

/** "31 Dec" style last date for cards (Pakistan time). */
export function lastDateShort(expiresAt?: string | null): string {
  return expiresAt ? new Date(expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : '';
}

// True once the last date has fully passed in Pakistan time.
export function isJobClosed(expiresAt?: string | null): boolean {
  return !!expiresAt && new Date(expiresAt).getTime() <= Date.now() - CLOSE_AFTER_MS;
}

// Jobs whose last date passed this many days ago stay on the site (for reference) but are kept out of
// Google search, so Google mostly sees pages that are still useful. Change the number here only.
export const LONG_CLOSED_DAYS = 60;

/** True when the job's last date was more than LONG_CLOSED_DAYS ago (jobs without a date never qualify). */
export function isLongClosed(expiresAt?: string | null): boolean {
  if (!expiresAt) return false;
  const closedAt = new Date(expiresAt).getTime() + CLOSE_AFTER_MS;
  return Number.isFinite(closedAt) && Date.now() - closedAt > LONG_CLOSED_DAYS * 24 * 60 * 60 * 1000;
}
