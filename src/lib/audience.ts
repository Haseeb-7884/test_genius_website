import { classifyBot } from './botDetect';

// Real-visitor counting for the admin "Organic Traffic" page.
//
// • Counts real people only: robots, AI agents, headless/automated browsers and the owners' own
//   browsers are skipped (owners switch themselves off once per browser with ?tg_owner=on).
// • Anonymous: no cookies and nothing personal. A random ID lives in sessionStorage only until the
//   tab is closed, so one visit = one tab session.
// • Light: plain fetch calls to two small database functions (no database library is loaded),
//   one when a page opens and a short "still here" update every 30 seconds while the page is visible.
//
// Records per page: path, where the visit came from (search, AI assistant, social, direct, other site),
// device type, OS, browser, visible time and how far the page was scrolled.

const OWNER_KEY = 'tg_owner';
const SESSION_KEY = 'tg_vsid';
const SOURCE_KEY = 'tg_vsrc';
// "Still here" updates: one a minute, and at most 10 per page (a page left open for hours costs nothing more).
// The exact time is also sent when the visitor leaves, so durations stay accurate with very few requests.
const HEARTBEAT_MS = 60_000;
const MAX_HEARTBEATS = 10;

/** Off switch: set NEXT_PUBLIC_TRAFFIC_TRACKING=off on the host and redeploy to stop all visitor/robot counting. */
export const TRACKING_ON = process.env.NEXT_PUBLIC_TRAFFIC_TRACKING !== 'off';

type Source = 'search' | 'ai' | 'social' | 'direct' | 'referral';

const SEARCH = /(^|\.)(google\.[a-z.]+|bing\.com|yahoo\.com|duckduckgo\.com|yandex\.[a-z.]+|baidu\.com|ecosia\.org|search\.brave\.com|startpage\.com|qwant\.com)$/i;
const AI: [RegExp, string][] = [
  [/(^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com)$/i, 'ChatGPT'],
  [/(^|\.)perplexity\.ai$/i, 'Perplexity'],
  [/(^|\.)(gemini\.google\.com|bard\.google\.com)$/i, 'Gemini'],
  [/(^|\.)copilot\.microsoft\.com$/i, 'Copilot'],
  [/(^|\.)claude\.ai$/i, 'Claude'],
  [/(^|\.)(chat\.deepseek\.com|deepseek\.com)$/i, 'DeepSeek'],
  [/(^|\.)(grok\.com|x\.ai)$/i, 'Grok'],
  [/(^|\.)(meta\.ai|poe\.com|you\.com|phind\.com|chat\.mistral\.ai)$/i, 'Other AI assistant'],
];
const SOCIAL: [RegExp, string][] = [
  [/(^|\.)(facebook\.com|fb\.com|messenger\.com)$/i, 'Facebook'],
  [/(^|\.)instagram\.com$/i, 'Instagram'],
  [/(^|\.)(whatsapp\.com|wa\.me)$/i, 'WhatsApp'],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/i, 'X / Twitter'],
  [/(^|\.)linkedin\.com|lnkd\.in$/i, 'LinkedIn'],
  [/(^|\.)(youtube\.com|youtu\.be)$/i, 'YouTube'],
  [/(^|\.)(t\.me|telegram\.org)$/i, 'Telegram'],
  [/(^|\.)(tiktok\.com|reddit\.com|pinterest\.com|quora\.com|snapchat\.com|threads\.net)$/i, 'Other social'],
];
const UTM_SOCIAL: Record<string, string> = { whatsapp: 'WhatsApp', facebook: 'Facebook', fb: 'Facebook', instagram: 'Instagram', ig: 'Instagram', twitter: 'X / Twitter', x: 'X / Twitter', linkedin: 'LinkedIn', telegram: 'Telegram', youtube: 'YouTube' };

function classifySource(referrer: string, search: string): { source: Source; name: string } {
  const utm = new URLSearchParams(search).get('utm_source')?.toLowerCase().trim();
  if (utm) {
    if (UTM_SOCIAL[utm]) return { source: 'social', name: UTM_SOCIAL[utm] };
    if (/chatgpt|openai|perplexity|gemini|copilot|claude/.test(utm)) return { source: 'ai', name: utm.replace(/\.com$/, '') };
    if (/google|bing|yahoo|duckduckgo/.test(utm)) return { source: 'search', name: utm };
  }
  if (!referrer) return { source: 'direct', name: 'Direct / bookmark' };
  let host = '';
  try {
    const u = new URL(referrer);
    // Android apps pass themselves as android-app://<package>
    if (u.protocol === 'android-app:') {
      const pkg = u.hostname;
      if (/googlequicksearchbox/.test(pkg)) return { source: 'search', name: 'Google (app)' };
      if (/facebook/.test(pkg)) return { source: 'social', name: 'Facebook' };
      if (/whatsapp/.test(pkg)) return { source: 'social', name: 'WhatsApp' };
      if (/gm$/.test(pkg)) return { source: 'referral', name: 'Gmail' };
      return { source: 'referral', name: pkg.slice(0, 40) };
    }
    host = u.hostname.replace(/^www\./, '').toLowerCase();
  } catch { return { source: 'direct', name: 'Direct / bookmark' }; }
  for (const [re, name] of AI) if (re.test(host)) return { source: 'ai', name };
  if (SEARCH.test(host)) {
    const name = host.includes('google') ? 'Google' : host.includes('bing') ? 'Bing' : host.includes('yahoo') ? 'Yahoo' : host.includes('duckduckgo') ? 'DuckDuckGo' : host;
    return { source: 'search', name };
  }
  for (const [re, name] of SOCIAL) if (re.test(host)) return { source: 'social', name };
  return { source: 'referral', name: host.slice(0, 40) };
}

function deviceInfo(): { device: 'mobile' | 'tablet' | 'desktop'; os: string; browser: string } {
  const ua = navigator.userAgent;
  const tablet = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const mobile = !tablet && /Mobi|iPhone|iPod|Android|Windows Phone|Opera Mini/i.test(ua);
  const os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iOS'
    : /Windows/i.test(ua) ? 'Windows' : /CrOS/i.test(ua) ? 'ChromeOS' : /Mac OS X|Macintosh/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'Other';
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /UCBrowser/.test(ua) ? 'UC Browser' : /FBAN|FBAV|Instagram|WhatsApp/.test(ua) ? 'In-app browser' : /Firefox|FxiOS/.test(ua) ? 'Firefox'
    : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Other';
  return { device: tablet ? 'tablet' : mobile ? 'mobile' : 'desktop', os, browser };
}

/** Owners switch counting off for their own browser with ?tg_owner=on (and back on with ?tg_owner=off). */
export function applyOwnerSwitch(): void {
  try {
    const url = new URL(window.location.href);
    const v = url.searchParams.get('tg_owner');
    if (v === null) return;
    if (v === 'on') localStorage.setItem(OWNER_KEY, '1');
    if (v === 'off') localStorage.removeItem(OWNER_KEY);
    url.searchParams.delete('tg_owner');
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    // A small confirmation so the owner knows it worked.
    window.alert(v === 'on'
      ? 'TestGenius: this browser is now excluded from visitor statistics.'
      : 'TestGenius: this browser is counted in visitor statistics again.');
  } catch { /* ignore */ }
}

/** True when this browser must never be counted (owner, robot, automation, local development). */
export function shouldSkipCounting(): boolean {
  if (!TRACKING_ON) return true;
  try {
    if (localStorage.getItem(OWNER_KEY) === '1') return true;
  } catch { /* storage blocked: still count */ }
  const host = window.location.hostname;
  if (host !== 'testgenius.pk' && host !== 'www.testgenius.pk') return true; // localhost, previews
  if ((navigator as Navigator & { webdriver?: boolean }).webdriver) return true; // automated / AI-driven browsers
  if (classifyBot(navigator.userAgent)) return true;
  return false;
}

const uuid = (): string =>
  (crypto as Crypto & { randomUUID?: () => string }).randomUUID?.() ||
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16); });

function rpc(fn: string, body: Record<string, unknown>): void {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return;
  try {
    // keepalive lets the last update go out even while the tab is closing.
    fetch(`${url}/rest/v1/rpc/${fn}`, {
      method: 'POST', keepalive: true,
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => { /* never break the page */ });
  } catch { /* never break the page */ }
}

function session(): { id: string; source: Source; name: string; landing: boolean } {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    const saved = sessionStorage.getItem(SOURCE_KEY);
    if (id && saved) {
      const s = JSON.parse(saved) as { source: Source; name: string };
      return { id, source: s.source, name: s.name, landing: false };
    }
    id = uuid();
    const s = classifySource(document.referrer, window.location.search);
    sessionStorage.setItem(SESSION_KEY, id);
    sessionStorage.setItem(SOURCE_KEY, JSON.stringify(s));
    return { id, ...s, landing: true };
  } catch {
    return { id: uuid(), ...classifySource(document.referrer, window.location.search), landing: true };
  }
}

/**
 * Starts counting one page view. Returns a stop function (call it when the page changes).
 * Visible time only: time spent in a background tab is not counted.
 */
export function startPageView(path: string): () => void {
  const s = session();
  const id = uuid();
  const { device, os, browser } = deviceInfo();
  rpc('tg_visit_start', {
    p_id: id, p_session: s.id, p_path: path.slice(0, 300), p_source: s.source, p_source_name: s.name,
    p_device: device, p_os: os, p_browser: browser, p_screen: Math.round(window.screen?.width || 0), p_landing: s.landing,
  });

  let visibleMs = 0;
  let since = document.visibilityState === 'visible' ? Date.now() : 0;
  let maxScroll = 0;
  let lastSent = -1;

  const elapsed = () => Math.round((visibleMs + (since ? Date.now() - since : 0)) / 1000);
  const send = (force = false) => {
    const sec = elapsed();
    if (!force && sec === lastSent) return;
    lastSent = sec;
    rpc('tg_visit_end', { p_id: id, p_duration: sec, p_scroll: maxScroll });
  };
  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 100;
    if (pct > maxScroll) maxScroll = pct;
  };
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') {
      if (since) { visibleMs += Date.now() - since; since = 0; }
      send(true);
    } else if (!since) since = Date.now();
  };
  const onPageHide = () => send(true);
  let beats = 0;
  const timer = window.setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (++beats > MAX_HEARTBEATS) { window.clearInterval(timer); return; }
    send();
  }, HEARTBEAT_MS);

  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onPageHide);

  return () => {
    window.clearInterval(timer);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onPageHide);
    if (since) { visibleMs += Date.now() - since; since = 0; }
    send(true);
  };
}
