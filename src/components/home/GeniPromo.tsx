'use client';

import { Sparkles, ArrowRight } from 'lucide-react';
import { playfair } from '../../lib/fonts';
import Reveal from './Reveal';

// New section — this is net-new content, not a restyle of something that
// existed before. Geni AI (the floating chat widget, mounted globally in
// layout.tsx) had no homepage presence at all despite being a real, live
// feature — a visitor would only discover it by noticing the floating
// button. The "Chat with Geni" button below dispatches a custom event
// that the widget listens for (see GeniChatWidget.tsx) so this section
// opens the actual widget rather than a second, disconnected copy of it.
export default function GeniPromo() {
  return (
    <section className="py-20 px-4 bg-gradient-to-br from-[#1e1235] via-[#0f172a] to-[#1a0f2e] relative overflow-hidden">
      <div className="absolute top-10 right-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto relative text-center">
        <Reveal>
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white/10 text-purple-200 rounded-full text-sm font-medium mb-5">
            <Sparkles className="w-3.5 h-3.5" /> Powered by AI
          </span>
          <h2 className={`${playfair.className} text-3xl md:text-4xl font-bold text-white mb-4`}>
            Meet <span className="italic bg-gradient-to-r from-purple-300 to-blue-300 bg-clip-text text-transparent">Geni</span> — your study assistant
          </h2>
          <p className="text-gray-300 max-w-xl mx-auto mb-10 leading-relaxed">
            Available across every page, Geni answers questions about any topic on the platform — in plain Urdu or
            English. Ask it to find the right subject to practice, point you to a job or article, or answer questions about the site.
          </p>
        </Reveal>

        <Reveal className="max-w-md mx-auto text-left bg-[#111d35]/80 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm mb-8">
          <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-white/10">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#1e3a5f] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">G</div>
            <div>
              <p className="text-sm font-semibold text-white leading-none">Geni</p>
              <p className="text-[11px] text-emerald-400 mt-0.5 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Online
              </p>
            </div>
          </div>
          <div className="p-4 space-y-2.5">
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-[#7c3aed] flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0 mt-0.5">G</div>
              <p className="text-sm text-gray-200 bg-white/5 rounded-2xl rounded-tl-sm px-3.5 py-2.5 leading-relaxed">
                Assalamu Alaikum! I&apos;m Geni. Which exam are you preparing for? I&apos;ll point you to the right subjects to practice.
              </p>
            </div>
            <div className="flex justify-end">
              <p className="text-sm text-[#1e3a5f] bg-white rounded-2xl rounded-tr-sm px-3.5 py-2.5 leading-relaxed">
                I&apos;m preparing for NTS NAT-IE next month
              </p>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-[#7c3aed] flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0 mt-0.5">G</div>
              <p className="text-sm text-gray-200 bg-white/5 rounded-2xl rounded-tl-sm px-3.5 py-2.5 leading-relaxed">
                Great! Open the NTS category and tap Start Free Practice on any subject — you get instant answers, no signup. I can also show you the latest NTS jobs and articles.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-3 border-t border-white/10">
            <div className="flex-1 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-400">
              Ask Geni anything about your exam...
            </div>
          </div>
        </Reveal>

        <button
          onClick={() => window.dispatchEvent(new Event('open-geni-chat'))}
          className="group inline-flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] text-white rounded-full font-semibold hover:scale-[1.03] active:scale-[0.98] transition-all shadow-lg shadow-purple-900/40"
        >
          Chat with Geni <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </section>
  );
}
