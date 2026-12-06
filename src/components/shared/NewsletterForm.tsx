'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Loader2, CheckCircle2 } from 'lucide-react';

// Email sign-up box. "card" for article/job pages, "hero" for the big homepage section
// (form only — the section supplies the heading), "dark" for dark backgrounds.
export default function NewsletterForm({ variant = 'card' }: { variant?: 'dark' | 'card' | 'hero' | 'mini' | 'footer' }) {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot — must stay empty
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('loading'); setMsg('');
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setState('done');
        setMsg(data.already ? 'You are already subscribed. Thank you!' : data.confirm ? 'Almost done! Check your inbox and click the confirmation link.' : 'You are subscribed. Thank you!');
        setEmail('');
      } else { setState('error'); setMsg(data.error || 'Something went wrong. Please try again.'); }
    } catch { setState('error'); setMsg('Network problem. Please try again.'); }
  };

  if (variant === 'hero') {
    return (
      <div className="w-full max-w-xl mx-auto">
        {state === 'done' ? (
          <p className="flex items-center justify-center gap-2 text-base sm:text-lg font-medium text-white bg-white/15 rounded-2xl px-5 py-4">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-300" /> {msg}
          </p>
        ) : (
          <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2 bg-white/10 backdrop-blur rounded-xl p-1.5 border border-white/20 shadow-lg shadow-black/10">
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <input id="newsletter-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email address"
              className="flex-1 min-w-0 px-4 py-2.5 rounded-lg text-sm sm:text-base bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/70" />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)}
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} aria-hidden="true" />
            <button type="submit" disabled={state === 'loading'}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] hover:from-[#6d28d9] hover:to-[#5b21b6] text-white font-semibold transition hover:-translate-y-0.5 hover:shadow-xl cursor-pointer disabled:cursor-not-allowed active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg">
              {state === 'loading' && <Loader2 className="w-4 h-4 animate-spin" />} Subscribe Free
            </button>
          </form>
        )}
        {state === 'error' && <p className="text-sm text-red-200 mt-3 text-center">{msg}</p>}
        <p className="text-xs text-white/70 mt-2 text-center">
          No spam. Unsubscribe anytime. By subscribing you agree to our <Link prefetch={false} href="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </div>
    );
  }

  // Footer column: plain text like the other columns, email box and button on one line.
  if (variant === 'footer') {
    return (
      <div className="min-w-0">
        <p className="text-slate-300 text-sm leading-relaxed mb-3">Get new jobs and articles in your inbox. Free, no spam.</p>
        {state === 'done' ? (
          <p className="flex items-start gap-2 text-sm text-emerald-300"><CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" /> {msg}</p>
        ) : (
          <form onSubmit={submit} className="flex items-stretch gap-2">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Email address"
              className="flex-1 min-w-0 px-3 py-2 rounded-lg text-sm border bg-white/10 border-white/15 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/60" />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)}
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} aria-hidden="true" />
            <button type="submit" disabled={state === 'loading'}
              className="px-3.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-sm font-semibold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 flex items-center justify-center flex-shrink-0">
              {state === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Subscribe'}
            </button>
          </form>
        )}
        {state === 'error' && <p className="text-xs text-red-300 mt-2">{msg}</p>}
        <p className="text-xs text-slate-400 mt-2">By subscribing you agree to our <Link prefetch={false} href="/privacy" className="underline hover:text-white">Privacy Policy</Link>.</p>
      </div>
    );
  }

  // Small one-line version (kept for other uses).
  if (variant === 'mini') {
    return (
      <div className="min-w-0">
        <p className="text-slate-300 text-sm mb-1.5 flex items-center gap-2.5"><Mail className="w-4 h-4 text-purple-300 flex-shrink-0" /> Get jobs &amp; articles by email</p>
        {state === 'done' ? (
          <p className="flex items-start gap-2 text-xs text-emerald-300"><CheckCircle2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" /> {msg}</p>
        ) : (
          <form onSubmit={submit} className="flex gap-1.5 max-w-xs">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Email address"
              className="flex-1 min-w-0 px-3 py-1.5 rounded-lg text-sm border bg-white/10 border-white/15 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/60" />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)}
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} aria-hidden="true" />
            <button type="submit" disabled={state === 'loading'}
              className="px-3 py-1.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-sm font-semibold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 flex items-center justify-center flex-shrink-0">
              {state === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Subscribe'}
            </button>
          </form>
        )}
        {state === 'error' && <p className="text-xs text-red-300 mt-1.5">{msg}</p>}
      </div>
    );
  }

  const dark = variant === 'dark';
  return (
    <div className={dark ? '' : 'rounded-2xl border border-purple-100 dark:border-purple-500/20 bg-purple-50/60 dark:bg-purple-500/[0.06] p-5'}>
      <h3 className={`font-semibold text-sm flex items-center gap-2 mb-1 ${dark ? 'text-white uppercase tracking-wider' : 'text-[#1e3a5f] dark:text-white'}`}>
        <Mail className="w-4 h-4 text-[#7c3aed]" /> Get new jobs &amp; articles by email
      </h3>
      <p className={`text-xs mb-3 ${dark ? 'text-slate-300' : 'text-gray-500 dark:text-gray-400'}`}>Free updates from TestGenius. Unsubscribe anytime.</p>

      {state === 'done' ? (
        <p className="flex items-start gap-2 text-sm text-emerald-500"><CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" /> {msg}</p>
      ) : (
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address"
            className={`flex-1 min-w-0 px-3 py-2 rounded-lg text-sm border focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/60 ${dark ? 'bg-white/10 border-white/10 text-white placeholder-slate-400' : 'bg-white dark:bg-[#111d35] border-gray-200 dark:border-white/10 text-gray-800 dark:text-white'}`} />
          {/* Honeypot: hidden from people, bots fill it in. */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)}
            style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} aria-hidden="true" />
          <button type="submit" disabled={state === 'loading'}
            className="px-4 py-2 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-sm font-semibold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 flex items-center justify-center gap-2">
            {state === 'loading' && <Loader2 className="w-4 h-4 animate-spin" />} Subscribe
          </button>
        </form>
      )}
      {state === 'error' && <p className="text-xs text-red-400 mt-2">{msg}</p>}
      <p className={`text-[11px] mt-2 ${dark ? 'text-slate-400' : 'text-gray-400'}`}>
        By subscribing you agree to our <Link prefetch={false} href="/privacy" className="underline">Privacy Policy</Link>.
      </p>
    </div>
  );
}
