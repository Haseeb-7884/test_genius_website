// A job's "Expires On" is a date. The job stays visible for that whole day and
// is hidden after it. (The database also unpublishes it automatically.)
export function notExpiredFilter(): string {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  return `expires_at.is.null,expires_at.gte.${cutoff}`;
}

// True once the "Expires On" date has fully passed (the job is open through that day).
export function isJobClosed(expiresAt?: string | null): boolean {
  return !!expiresAt && new Date(expiresAt).getTime() < Date.now() - 24 * 60 * 60 * 1000;
}
