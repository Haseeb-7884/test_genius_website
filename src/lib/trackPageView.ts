import { looksLikeBot, seenRecently } from './isBot';
import { hasConsent } from './consent';

// One id per browser tab session (sessionStorage, not a persistent cookie)
// — enough to distinguish "5 page views from 1 visitor" from "5 page views
// from 5 visitors" without tracking anyone across visits or browser
// restarts. Regenerates on every new tab/session, by design.
const SESSION_KEY = 'tg_session_id';

function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  let id: string | null = null;
  try {
    id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, id);
    }
  } catch {
    // Private-browsing modes in some browsers throw on sessionStorage
    // access — falling back to a per-call random id just means that
    // visitor's page views won't be grouped into one "session" for the
    // unique-visitor count, which is a harmless degradation, not a failure.
    id = crypto.randomUUID();
  }
  return id;
}

/**
 * Fire-and-forget page view log — called once per route change from
 * PageViewTracker.tsx. Never blocks rendering and never surfaces an error
 * to the visitor; a failed insert here should be invisible to them, same
 * as blog_views/job_applies logging elsewhere in this codebase.
 */
export function trackPageView(path: string): void {
  if (typeof window === 'undefined') return;
  // Skip bots, and the same page reloaded/revisited within 30 minutes in this tab (saves database and request-log volume).
  if (!hasConsent() || looksLikeBot() || seenRecently(`pv_${path}`)) return;
  const row = { path, session_id: getSessionId(), referrer: document.referrer || null };
  // The database library is fetched only when a view is actually logged (after cookie consent),
  // so it is not part of every page's first download.
  import('./supabase/client')
    .then(({ createClient }) => createClient().from('page_views').insert(row))
    .then(({ error }) => {
      if (error) console.error('Error logging page view:', error);
    })
    .catch(() => { /* tracking must never break the page */ });
}
