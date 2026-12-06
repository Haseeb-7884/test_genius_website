// Cookie-consent choice, stored in this browser only (localStorage).
// 'granted' = analytics + personalised ads allowed, 'denied' = off.
export type ConsentChoice = 'granted' | 'denied';
export const CONSENT_KEY = 'tg_consent';
export const CONSENT_EVENT = 'tg-consent-change';
export const CONSENT_OPEN_EVENT = 'tg-consent-open';

export function getConsent(): ConsentChoice | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

export function hasConsent(): boolean {
  return getConsent() === 'granted';
}

export function setConsent(choice: ConsentChoice): void {
  try { localStorage.setItem(CONSENT_KEY, choice); } catch { /* storage blocked */ }
  // Ads: personalised only when accepted.
  try {
    const w = window as unknown as { adsbygoogle?: { requestNonPersonalizedAds?: number } & unknown[] };
    w.adsbygoogle = w.adsbygoogle || ([] as never);
    (w.adsbygoogle as { requestNonPersonalizedAds?: number }).requestNonPersonalizedAds = choice === 'granted' ? 0 : 1;
  } catch { /* ignore */ }
  // Google Consent Mode v2: tell gtag (loaded in <head> with everything denied by default) what was chosen.
  try {
    const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
    const v = choice === 'granted' ? 'granted' : 'denied';
    g?.('consent', 'update', { analytics_storage: v, ad_storage: v, ad_user_data: v, ad_personalization: v });
  } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }));
}

export function openConsentSettings(): void {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

// For useSyncExternalStore.
export function subscribeConsent(cb: () => void): () => void {
  window.addEventListener(CONSENT_EVENT, cb);
  window.addEventListener(CONSENT_OPEN_EVENT, cb);
  return () => {
    window.removeEventListener(CONSENT_EVENT, cb);
    window.removeEventListener(CONSENT_OPEN_EVENT, cb);
  };
}
