import { looksLikeBot } from './isBot';
import { hasConsent } from './consent';

// Anonymous activity log for jobs and articles (no login needed). Powers the
// admin "Content Trends" page: which categories / keywords are rising.
// Same session-id approach as trackPageView.ts: one random id per tab session,
// nothing persistent, nothing personal.
export type ContentEventType = 'job_view' | 'job_apply' | 'blog_view' | 'search_jobs' | 'search_blogs';

const SESSION_KEY = 'tg_session_id';

function sessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) { id = crypto.randomUUID(); sessionStorage.setItem(SESSION_KEY, id); }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

// Clean a typed search: lowercase, single spaces, max 80 chars, at least 2 chars.
export function normalizeKeyword(raw: string): string {
  return raw.toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 80);
}

// Fire-and-forget; never blocks the page and never shows an error to visitors.
export function trackContentEvent(e: {
  type: ContentEventType;
  contentId?: string | null;
  categoryId?: string | null;
  keyword?: string | null;
  channel?: string | null;
}): void {
  if (typeof window === 'undefined' || !hasConsent() || looksLikeBot()) return;
  const row = {
    event_type: e.type,
    content_id: e.contentId || null,
    content_category_id: e.categoryId || null,
    keyword: e.keyword || null,
    channel: e.channel || null,
    session_id: sessionId(),
  };
  // Database library loaded only when an event is actually logged (keeps it out of the first download).
  import('./supabase/client')
    .then(({ createClient }) => createClient().from('content_events').insert(row))
    .then(({ error }) => { if (error) console.error('content event not logged:', error.message); })
    .catch(() => { /* tracking must never break the page */ });
}

// Count a view once per tab session per item (refresh / back-forward don't inflate it).
export function trackContentViewOnce(type: 'job_view' | 'blog_view', contentId: string, categoryId?: string | null): void {
  if (typeof window === 'undefined') return;
  const key = `tg_seen_${type}_${contentId}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch { /* storage blocked: just log */ }
  trackContentEvent({ type, contentId, categoryId });
}
