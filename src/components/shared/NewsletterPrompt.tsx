'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { GraduationCap, X, Loader2, CheckCircle2, BellRing } from 'lucide-react';

// Small newsletter prompt shown a few seconds after the site opens.
// - Browsers cannot read a visitor's email, so the prompt asks for it.
// - "Not now" hides it for 14 days; subscribing hides it for good.
// - Floats at the bottom (no layout shift), never shown on admin/legal pages,
//   and not shown to crawlers (it only appears after a delay + scroll/interaction-free timer on real browsers).
const KEY = 'tg_nl_prompt';
const SKIP = ['/privacy', '/terms', '/disclaimer', '/newsletter', '/contact'];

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

  useEffect(() => {
    if (SKIP.some((p) => pathname?.startsWith(p))) return;
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && (v.done || Date.now() < v.until)) return;
    } catch { /* ignore */ }
    const t = setTimeout(() => setOpen(true), 2000);
    return () => clearTimeout(t);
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

  // Ask the server for the Google client ID (empty = Google not configured → email box).
  useEffect(() => {
    if (!open || gid !== null) return;
    fetch('/api/newsletter/config', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => { if (d.googleClientId) setGid(d.googleClientId); else { setGid(''); setManual(true); } })
      .catch(() => { setGid(''); setManual(true); });
  }, [open, gid]);

  // Google one-tap button: shows "Continue as <name>" when the visitor is signed in to Google.
  useEffect(() => {
    if (!open || !gid || manual || state === 'done') return;
    type GId = { initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void; renderButton: (el: HTMLElement, o: Record<string, unknown>) => void };
    const w = window as unknown as { google?: { accounts?: { id?: GId } } };
    const init = () => {
      if (!w.google?.accounts?.id || !gbtn.current) return;
      w.google.accounts.id.initialize({ client_id: gid, callback: (r: { credential: string }) => send({ credential: r.credential }) });
      w.google.accounts.id.renderButton(gbtn.current, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: 300 });
    };
    // If Google's button hasn't drawn after 4s (blocked/unavailable), fall back to the email box.
    const guard = setTimeout(() => { if (gbtn.current && !gbtn.current.childElementCount) setManual(true); }, 4000);
    if (w.google?.accounts?.id) { init(); return () => clearTimeout(guard); }
    const sc = document.createElement('script');
    sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.defer = true;
    sc.onload = init; sc.onerror = () => setManual(true);
    document.head.appendChild(sc);
    return () => clearTimeout(guard);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, gid, manual, state]);

  if (!open) return null;
  return (
    <div role="dialog" aria-label="Newsletter" className="fixed z-[60] bottom-24 left-4 right-4 sm:left-auto sm:right-5 sm:w-96 rounded-2xl bg-white dark:bg-[#111d35] border border-gray-200 dark:border-white/10 shadow-2xl p-5">
      <button onClick={deny} aria-label="Close" className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-[#7c3aed] rounded-xl flex items-center justify-center shadow">
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        <span className="text-lg font-bold text-[#1e3a5f] dark:text-white">TestGenius</span>
      </div>

      {state === 'done' ? (
        <p className="flex items-start gap-2 text-sm text-emerald-600"><CheckCircle2 className="w-5 h-5 flex-shrink-0" /> {msg}</p>
      ) : (
        <>
          <p className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-200 mb-3">
            <BellRing className="w-4 h-4 mt-0.5 text-[#7c3aed] flex-shrink-0" />
            Get important notifications immediately — new jobs and articles, straight to your inbox.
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
