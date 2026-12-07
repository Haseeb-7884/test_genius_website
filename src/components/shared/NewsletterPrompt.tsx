'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { GraduationCap, X, Loader2, CheckCircle2, BellRing } from 'lucide-react';
import { getConsent, CONSENT_EVENT } from '../../lib/consent';

// Small newsletter prompt shown a few seconds after the site opens.
// - Browsers cannot read a visitor's email, so the prompt asks for it.
// - "Not now" hides it for 14 days; subscribing hides it for good.
// - Floats at the bottom (no layout shift), never shown on admin/legal pages,
//   and not shown to crawlers (it only appears after a delay + scroll/interaction-free timer on real browsers).
const KEY = 'tg_nl_prompt';
const SKIP = ['/privacy', '/terms', '/disclaimer', '/newsletter', '/contact'];
// Never interrupt a student who is answering MCQs.
const PRACTICE_RE = /^\/subject\/[^/]+\/practice/;

// One config request per tab — not one per page navigation.
let cfgPromise: Promise<{ googleClientId?: string }> | null = null;

export default function NewsletterPrompt() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [gid, setGid] = useState<string | null>(null); // null = still loading
  const [manual, setManual] = useState(false);
  const gbtn = useRef<HTMLDivElement>(null);

  const [gsiReady, setGsiReady] = useState(false);

  // As soon as the page loads (not when the card opens): fetch the Google client ID and
  // load Google's script in the background, so the account is already picked up when the
  // card appears a few seconds later.
  useEffect(() => {
    if (SKIP.some((p) => pathname?.startsWith(p)) || PRACTICE_RE.test(pathname || '')) return;
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && (v.done || Date.now() < v.until)) return;
    } catch { /* ignore */ }

    let cancelled = false;
    (cfgPromise ||= fetch('/api/newsletter/config').then((r) => r.json()))
      .then((d) => d)
      .then((d) => {
        if (cancelled) return;
        if (!d.googleClientId) { setGid(''); setManual(true); return; }
        setGid(d.googleClientId);
        const w = window as unknown as { google?: { accounts?: { id?: unknown } } };
        if (w.google?.accounts?.id) { setGsiReady(true); return; }
        const sc = document.createElement('script');
        sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.defer = true;
        sc.onload = () => setGsiReady(true);
        sc.onerror = () => setManual(true);
        document.head.appendChild(sc);
      })
      .catch(() => { if (!cancelled) { setGid(''); setManual(true); } });

    // Opens only after the visitor has been on the page a while, scrolled a little and answered the cookie
    // banner - so it never covers the first screen, the cookie choice or any content/ad slot at the top.
    let timeOk = false; let shown = false;
    const tryOpen = () => {
      if (cancelled || shown || !timeOk || window.scrollY < 400 || getConsent() === null) return;
      shown = true; setOpen(true);
    };
    const t = setTimeout(() => { timeOk = true; tryOpen(); }, 8000);
    window.addEventListener('scroll', tryOpen, { passive: true });
    window.addEventListener(CONSENT_EVENT, tryOpen);
    return () => { cancelled = true; clearTimeout(t); window.removeEventListener('scroll', tryOpen); window.removeEventListener(CONSENT_EVENT, tryOpen); };
  }, [pathname]);

  const remember = (done: boolean) => {
    try { localStorage.setItem(KEY, JSON.stringify({ done, until: Date.now() + 14 * 864e5 })); } catch { /* ignore */ }
  };
  const deny = () => { remember(false); setOpen(false); };

  const send = async (payload: { email?: string; credential?: string }) => {
    setState('loading'); setMsg('');
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...payload, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setState('done');
        setMsg(data.already ? 'You are already subscribed.'
          : data.confirm ? 'Almost done! Check your inbox and click the confirmation link.'
          : 'Successfully subscribed! You will get new jobs and articles by email.');
        remember(true);
        setTimeout(() => setOpen(false), 5000);
      } else { setState('error'); setMsg(data.error || 'Something went wrong. Please try again.'); }
    } catch { setState('error'); setMsg('Network problem. Please try again.'); }
  };
  const accept = (e: React.FormEvent) => { e.preventDefault(); send({ email }); };

  // Draw Google's "Continue as <name>" button (account is already picked up by Google).
  useEffect(() => {
    if (!open || !gid || !gsiReady || manual || state === 'done') return;
    type GId = { initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void; renderButton: (el: HTMLElement, o: Record<string, unknown>) => void };
    const w = window as unknown as { google?: { accounts?: { id?: GId } } };
    if (!w.google?.accounts?.id || !gbtn.current) return;
    w.google.accounts.id.initialize({ client_id: gid, callback: (r: { credential: string }) => send({ credential: r.credential }) });
    w.google.accounts.id.renderButton(gbtn.current, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: 280 });
    // If the button still hasn't drawn after 4s (blocked/unavailable), fall back to the email box.
    const guard = setTimeout(() => { if (gbtn.current && !gbtn.current.childElementCount) setManual(true); }, 4000);
    return () => clearTimeout(guard);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, gid, gsiReady, manual, state]);

  if (!open || PRACTICE_RE.test(pathname || '')) return null;
  return (
    <div role="dialog" aria-label="Newsletter" className="nl-slide fixed z-[55] bottom-3 left-3 right-20 sm:right-auto sm:left-5 sm:bottom-5 sm:w-80 rounded-2xl bg-white dark:bg-[#111d35] border border-gray-200 dark:border-white/10 shadow-xl p-4">
      <button onClick={deny} aria-label="Close" className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
      <div className="flex items-center gap-2.5 mb-2.5">
        <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-[#7c3aed] rounded-xl flex items-center justify-center shadow">
          <GraduationCap className="w-4 h-4 text-white" />
        </div>
        <span className="text-base font-bold text-[#1e3a5f] dark:text-white">TestGenius</span>
      </div>

      {state === 'done' ? (
        <p className="flex items-start gap-2 text-sm text-emerald-600"><CheckCircle2 className="w-5 h-5 flex-shrink-0" /> {msg}</p>
      ) : (
        <>
          <p className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-200 mb-3">
            <BellRing className="w-4 h-4 mt-0.5 text-[#7c3aed] flex-shrink-0" />
            Get new jobs and articles in your inbox, as soon as they are posted.
          </p>
          {!manual && gid && (
            <div className="space-y-2">
              <div ref={gbtn} className="flex justify-center min-h-[44px]" />
              {state === 'loading' && <p className="text-xs text-gray-500 text-center">Subscribing…</p>}
              {state === 'error' && <p className="text-xs text-red-500 text-center">{msg}</p>}
              <div className="flex items-center justify-between pt-1">
                <button type="button" onClick={() => setManual(true)} className="text-xs text-[#7c3aed] underline">Use another email</button>
                <button type="button" onClick={deny} className="px-4 py-1.5 rounded-lg border border-gray-200 dark:border-white/10 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">Deny</button>
              </div>
            </div>
          )}
          {manual && <form onSubmit={accept} className="space-y-2">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address"
              className="w-full px-3 py-2 rounded-lg text-sm border border-gray-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/60" />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)}
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} aria-hidden="true" />
            {state === 'error' && <p className="text-xs text-red-500">{msg}</p>}
            <div className="flex gap-2">
              <button type="submit" disabled={state === 'loading'} className="flex-1 px-4 py-2 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
                {state === 'loading' && <Loader2 className="w-4 h-4 animate-spin" />} Accept
              </button>
              <button type="button" onClick={deny} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-white/10 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">Deny</button>
            </div>
          </form>}
        </>
      )}
    </div>
  );
}
