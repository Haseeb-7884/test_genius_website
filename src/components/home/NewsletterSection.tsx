import { Mail, Briefcase, FileText, BellRing } from 'lucide-react';
import NewsletterForm from '../shared/NewsletterForm';
import Reveal from './Reveal';

// Homepage newsletter sign-up, shown as a raised gradient card between two plain sections so it
// stands out. Laptops: text on the left, form on the right. Phones: stacked and centred.
export default function NewsletterSection() {
  const perks = [
    { icon: Briefcase, text: 'Latest jobs' },
    { icon: FileText, text: 'New exam guides' },
    { icon: BellRing, text: 'Exam & admission alerts' },
  ];
  return (
    <section id="newsletter" className="py-12 sm:py-14 px-4 bg-gray-50 dark:bg-[#0f172a]">
      <Reveal className="max-w-6xl mx-auto">
      <div className="tg-nl-card relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] shadow-2xl shadow-purple-900/25 ring-1 ring-white/10 px-6 py-9 sm:px-10 sm:py-11">
        <div className="animate-blob-1 absolute -top-24 -right-16 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="animate-blob-2 absolute -bottom-24 -left-16 w-64 h-64 bg-white/[0.07] rounded-full blur-3xl pointer-events-none" />
        {/* Soft light sweep across the card every few seconds */}
        <div className="tg-nl-shine absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 pointer-events-none" aria-hidden="true" />

        <div className="relative grid lg:grid-cols-2 gap-7 lg:gap-12 items-center text-center lg:text-left">
          <div>
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-3">
              <span className="relative w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center flex-shrink-0 shadow-lg shadow-black/10">
                <span className="absolute inset-0 rounded-2xl bg-white/30 animate-ping [animation-duration:2.6s]" aria-hidden="true" />
                <Mail className="relative w-5 h-5 text-white" />
              </span>
              <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-semibold tracking-wide text-white uppercase">Free email updates</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2 leading-tight">Never miss a new job or article</h2>
            <p className="text-sm sm:text-base text-white/85 max-w-lg mx-auto lg:mx-0">
              Join the TestGenius newsletter and get fresh jobs, exam guides and alerts straight to your inbox.
            </p>
            <ul className="mt-4 flex flex-wrap justify-center lg:justify-start gap-2">
              {perks.map(({ icon: Icon, text }) => (
                <li key={text} className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-1 text-xs text-white">
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" /> {text}
                </li>
              ))}
            </ul>
          </div>

          <NewsletterForm variant="hero" />
        </div>
      </div>
      </Reveal>
    </section>
  );
}
