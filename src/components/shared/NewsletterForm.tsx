'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Loader2, CheckCircle2 } from 'lucide-react';

// Email sign-up box. variant "dark" is for the footer, "card" for article/job pages.
export default function NewsletterForm({ variant = 'card' }: { variant?: 'dark' | 'card' }) {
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
        setMsg(data.confirm ? 'Almost done! Check your inbox and click the confirmation link.' : 'You are subscribed. Thank you!');
        setEmail('');
      } else { setState('error'); setMsg(data.error || 'Something went wrong. Please try again.'); }
    } catch { setState('error'); setMsg('Network problem. Please try again.'); }
  };

  const dark = variant === 'dark';
  return (
    <div className={dark ? '' : 'rounded-2xl border border-purple-100 dark:border-purple-500/20 bg-purple-50/60 dark:bg-purple-500/[0.06] p-5'}>
      <h3 className={`font-semibold text-sm flex items-center gap-2 mb-1 ${dark ? 'text-white uppercase tracking-wider' : 'text-[#1e3a5f] dark:text-white'}`}>
        <Mail className="w-4 h-4 text-[#7c3aed]" /> Get new jobs &amp; articles by email
      </h3>
      <p className={`text-xs mb-3 ${dark ? 'text-gray-400' : 'text-gray-500 dark:text-gray-400'}`}>Free updates from TestGenius. Unsubscribe anytime.</p>

      {state === 'done' ? (
        <p className="flex items-start gap-2 text-sm text-emerald-500"><CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" /> {msg}</p>
      ) : (
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address"
            className={`flex-1 min-w-0 px-3 py-2 rounded-lg text-sm border focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/60 ${dark ? 'bg-white/10 border-white/10 text-white placeholder-gray-400' : 'bg-white dark:bg-[#111d35] border-gray-200 dark:border-white/10 text-gray-800 dark:text-white'}`} />
          {/* Honeypot: hidden from people, bots fill it in. */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)}
            style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} aria-hidden="true" />
          <button type="submit" disabled={state === 'loading'}
            className="px-4 py-2 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-sm font-semibold transition disabled:opacity-60 flex items-center justify-center gap-2">
            {state === 'loading' && <Loader2 className="w-4 h-4 animate-spin" />} Subscribe
          </button>
        </form>
      )}
      {state === 'error' && <p className="text-xs text-red-400 mt-2">{msg}</p>}
      <p className={`text-[11px] mt-2 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
        By subscribing you agree to our <Link href="/privacy" className="underline">Privacy Policy</Link>.
      </p>
    </div>
  );
}
