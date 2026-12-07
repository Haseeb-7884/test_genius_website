'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Sparkles, X, Send, Loader2 } from 'lucide-react';
import WhatsAppChannel from './WhatsAppChannel';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Turns site paths in Geni's replies (e.g. /jobs/some-job) into tappable links.
// Long detail paths show as "View →"; short ones (/jobs, /blog) show the path.
function linkify(text: string) {
  return text.split(/(\/(?:jobs|blog|subject|categories|terms|privacy|disclaimer|contact|about|search)(?:\/[\w-]+)?)/g).map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={part} className="font-semibold text-[#7c3aed] dark:text-purple-300 underline underline-offset-2 hover:opacity-80">
        {part.split('/').length > 2 ? 'View →' : part}
      </a>
    ) : part
  );
}

const GREETING: ChatMessage = {
  role: 'assistant',
  content: "Hi! I'm Geni AI 👋 Ask me about practicing MCQs, exam-prep articles, or job listings on TestGenius.",
};

// Conversation history lives only in this component's state for v1 — no
// server-side persistence, so it resets on refresh. Matches the scope of
// the original spec (chat widget, not a saved-history feature).
export default function GeniChatWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  // Lets other components (e.g. the homepage's "Meet Geni" promo section)
  // open this floating widget without prop-drilling isOpen through the
  // whole tree — this widget is mounted once, globally, in layout.tsx.
  useEffect(() => {
    const openChat = () => setIsOpen(true);
    window.addEventListener('open-geni-chat', openChat);
    return () => window.removeEventListener('open-geni-chat', openChat);
  }, []);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      // Only role/content of prior turns are sent — the greeting above is
      // local-only UI, not part of the actual conversation sent to the API.
      const res = await fetch('/api/geni-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages.filter((m) => m !== GREETING) }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong — please try again.');
        return;
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch {
      setError('Could not reach Geni AI — check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // While a student is answering MCQs (the practice page) the floating Geni and WhatsApp buttons are
  // hidden, so they never cover the options or the Next button on small screens.
  if (/^\/subject\/[^/]+\/practice/.test(pathname || '')) return null;

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end gap-2 sm:gap-3">
      {isOpen && (
        <div
          className="w-[min(24rem,calc(100%-2.5rem))] h-[min(32rem,70vh)] flex flex-col
            bg-white dark:bg-[#0d1526] rounded-2xl shadow-2xl border border-gray-100 dark:border-white/[0.08]
            overflow-hidden animate-fade-up"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 px-4 py-3.5 bg-gradient-to-r from-[#7c3aed] to-[#1e3a5f] flex-shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white leading-none">Geni AI</p>
                <p className="text-[11px] text-purple-100 mt-0.5">TestGenius support assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close Geni AI"
              className="w-7 h-7 flex items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white transition flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            data-lenis-prevent
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50 dark:bg-[#0a0f1e]"
            style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(139,92,246,0.3) transparent' }}
          >
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                    m.role === 'user'
                      ? 'bg-[#7c3aed] text-white rounded-br-sm'
                      : 'bg-white dark:bg-[#1e293b] text-gray-700 dark:text-gray-200 border border-gray-100 dark:border-white/[0.06] rounded-bl-sm'
                  }`}
                >
                  {m.role === 'user' ? m.content : linkify(m.content)}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-white dark:bg-[#1e293b] border border-gray-100 dark:border-white/[0.06] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" />
                </div>
              </div>
            )}

            {error && (
              <p className="text-xs text-red-500 text-center px-2">{error}</p>
            )}
          </div>

          {/* Input */}
          <div className="flex items-center gap-2 p-3 border-t border-gray-100 dark:border-white/[0.06] bg-white dark:bg-[#0d1526] flex-shrink-0">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              placeholder="Ask about MCQs, jobs, articles..."
              maxLength={2000}
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-white/10
                bg-gray-50 dark:bg-[#111d35] text-gray-900 dark:text-white text-sm
                placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 disabled:opacity-60"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl
                bg-[#7c3aed] hover:bg-[#6d28d9] text-white transition
                disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      {/* Phones: shown on the home page only (it would cover content on other pages); larger screens: everywhere. */}
      <div className={pathname === '/' ? '' : 'hidden md:block'}>
        <WhatsAppChannel />
      </div>

      {/* Floating toggle button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close Geni AI chat' : 'Open Geni AI chat'}
        className="w-14 h-14 flex items-center justify-center rounded-full
          bg-gradient-to-br from-[#7c3aed] to-[#1e3a5f] text-white
          shadow-lg shadow-purple-900/30 hover:shadow-xl hover:scale-105
          transition-all"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
      </button>
    </div>
  );
}
