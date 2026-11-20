// Crawlers, link-preview bots and automated browsers are not visitors: logging them only
// fills the database and Supabase's request log (and counts toward the free plan's limits).
const BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python|node-fetch|axios|monitor|uptime|pingdom/i;

export function looksLikeBot(): boolean {
  if (typeof navigator === 'undefined') return true;
  if ((navigator as Navigator & { webdriver?: boolean }).webdriver) return true;
  return BOT_RE.test(navigator.userAgent || '');
}

// True if this path was already logged in this tab within the last 30 minutes.
export function seenRecently(key: string): boolean {
  try {
    const k = `tg_seen_${key}`;
    const last = Number(sessionStorage.getItem(k) || 0);
    if (last && Date.now() - last < 30 * 60 * 1000) return true;
    sessionStorage.setItem(k, String(Date.now()));
  } catch { /* storage blocked: just log it */ }
  return false;
}
