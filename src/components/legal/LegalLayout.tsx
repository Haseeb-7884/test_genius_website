import type { ReactNode } from 'react';
import Link from 'next/link';
import { ListOrdered, Mail, MessageSquare } from 'lucide-react';
import { WhatsAppLogo } from '../home/ContactForm';

// Shared layout for Privacy, Terms and Disclaimer: header, "On this page" list,
// numbered section cards and a contact card. Server component, no client JS.

export const legalP = 'text-gray-600 dark:text-gray-300 leading-relaxed mb-3 last:mb-0';
export const legalUl = 'list-disc pl-5 space-y-1.5 mb-3 last:mb-0 text-gray-600 dark:text-gray-300 leading-relaxed marker:text-[#7c3aed]';
export const legalLink = 'text-[#7c3aed] hover:underline font-medium';

export interface LegalSection { id: string; title: string; body: ReactNode }

// Same hero as the About and Contact pages: dark gradient, centred, soft glows.
export function LegalHero({ icon, title, subtitle, updated }: { icon: ReactNode; title: string; subtitle: string; updated: string }) {
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-[#1e3a5f] via-[#2b2f77] to-[#7c3aed] text-white">
      <div className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-purple-300/20 blur-3xl pointer-events-none" />
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 text-center">
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/15 text-xs sm:text-sm font-medium mb-4 sm:mb-5">{icon} Legal</span>
        <h1 className="text-[1.75rem] sm:text-4xl lg:text-5xl font-bold leading-[1.2] tracking-tight mb-3 sm:mb-4 [text-wrap:balance]">{title}</h1>
        <p className="max-w-xl mx-auto text-purple-100 text-sm sm:text-base lg:text-lg leading-relaxed [text-wrap:pretty]">{subtitle}</p>
        <p className="mt-4 inline-block text-xs sm:text-sm text-purple-200/90 border-t border-white/20 pt-3">Last updated: {updated}</p>
      </div>
    </header>
  );
}

interface Props {
  icon: ReactNode;
  title: string;
  subtitle: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
  contactNote?: string;
  whatsapp?: string;
  children?: never;
}

export default function LegalLayout({ icon, title, subtitle, updated, intro, sections, contactNote, whatsapp }: Props) {
  return (
    <>
      <LegalHero icon={icon} title={title} subtitle={subtitle} updated={updated} />

      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 lg:grid lg:grid-cols-[260px_1fr] lg:gap-10">
        {/* On this page */}
        <aside className="mb-6 lg:mb-0">
          <nav aria-label="On this page" className="lg:sticky lg:top-24 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-4 sm:p-5 shadow-sm">
            <details className="group" open>
              <summary className="flex items-center gap-2 cursor-pointer list-none text-sm font-semibold text-[#1e3a5f] dark:text-white lg:cursor-default">
                <ListOrdered className="w-4 h-4 text-[#7c3aed]" /> On this page
                <span className="ml-auto text-[#7c3aed] transition group-open:rotate-45 lg:hidden">+</span>
              </summary>
              <ol className="mt-3 space-y-1.5 text-sm">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="flex gap-2 text-gray-600 dark:text-gray-300 hover:text-[#7c3aed] dark:hover:text-purple-300 transition">
                      <span className="text-gray-400 tabular-nums w-5 flex-shrink-0">{i + 1}.</span>
                      <span>{s.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          </nav>
        </aside>

        <main className="min-w-0">
          <div className="rounded-2xl border border-purple-100 dark:border-purple-500/20 bg-purple-50/60 dark:bg-purple-500/10 p-4 sm:p-5 mb-5 sm:mb-6 text-gray-700 dark:text-gray-200 leading-relaxed">
            {intro}
          </div>

          <div className="space-y-4 sm:space-y-5">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-24 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-4 sm:p-6 shadow-sm">
                <h2 className="flex items-center gap-3 text-lg sm:text-xl font-bold text-[#1e3a5f] dark:text-white mb-3">
                  <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] text-white text-sm font-bold flex items-center justify-center">{i + 1}</span>
                  {s.title}
                </h2>
                <div className="text-[15px]">{s.body}</div>
              </section>
            ))}
          </div>

          <div className="mt-5 sm:mt-6 rounded-2xl bg-gradient-to-r from-[#1e3a5f] via-[#2b2f77] to-[#7c3aed] text-white px-4 py-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6 lg:justify-between text-center lg:text-left">
            <div className="flex flex-col lg:flex-row items-center gap-2.5 sm:gap-4">
              <span className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center flex-shrink-0"><MessageSquare className="w-5 h-5 sm:w-6 sm:h-6" /></span>
              <div>
                <p className="font-semibold text-base sm:text-lg">Questions about this page?</p>
                <p className="text-xs sm:text-sm text-purple-100 mt-0.5">{contactNote || 'Write to us and we will reply within 24 hours.'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 lg:flex lg:flex-shrink-0">
              <a href="mailto:support@testgenius.pk" className="col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#1e3a5f] text-[13px] sm:text-sm font-semibold hover:bg-gray-100 transition whitespace-nowrap"><Mail className="w-4 h-4" /> support@testgenius.pk</a>
              {whatsapp && (
                <a href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-[#25D366] text-white text-[13px] sm:text-sm font-semibold hover:bg-[#1ebe5b] transition"><WhatsAppLogo className="w-[18px] h-[18px]" /> WhatsApp</a>
              )}
              <Link prefetch={false} href="/contact" className={`inline-flex items-center justify-center px-3 sm:px-4 py-2.5 rounded-xl border border-white/40 text-white text-[13px] sm:text-sm font-semibold hover:bg-white/10 transition ${whatsapp ? '' : 'col-span-2'}`}>Contact page</Link>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
