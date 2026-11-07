import { Mail, Briefcase, FileText, BellRing } from 'lucide-react';
import NewsletterForm from '../shared/NewsletterForm';

// Prominent homepage newsletter sign-up (replaces the old "Ready to test your
// knowledge?" banner). Same brand gradient as the rest of the page.
export default function NewsletterSection() {
  const perks = [
    { icon: Briefcase, text: 'Latest government & private jobs' },
    { icon: FileText, text: 'New exam guides & articles' },
    { icon: BellRing, text: 'Important exam & admission alerts' },
  ];
  return (
    <section id="newsletter" className="relative py-20 px-4 bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/[0.06] rounded-full blur-3xl -translate-y-1/3 translate-x-1/4 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-white/[0.06] rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

      <div className="max-w-3xl mx-auto text-center relative">
        <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shadow-lg shadow-black/10">
          <Mail className="w-7 h-7 text-white" />
        </div>
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white/10 text-white rounded-full text-sm font-medium mb-4">
          Free email updates
        </span>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Never miss a new job or article</h2>
        <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">
          Join our free newsletter and get fresh jobs, exam preparation guides and updates from TestGenius straight to your inbox.
        </p>

        <NewsletterForm variant="hero" />

        <ul className="mt-10 grid sm:grid-cols-3 gap-3 text-left">
          {perks.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-sm text-white/90">
              <Icon className="w-5 h-5 text-white flex-shrink-0" /> {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
