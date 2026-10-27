import { Zap, Award, BookOpen, Smartphone, Bot, Lock, Briefcase } from 'lucide-react';
import { PORTAL_LINKS_ENABLED } from '../../lib/siteConfig';
import { playfair } from '../../lib/fonts';
import Reveal from './Reveal';

export default function WhyTestGenius({ totalMCQs }: { totalMCQs: number }) {
  // "18,000+ Questions" in the Figma mockup is illustrative — using the
  // real, live totalMCQs count here instead so this claim stays accurate
  // as the question bank grows (same reasoning as every other real-number
  // section on this page).
  const features = [
    { icon: Zap, iconCls: 'text-amber-500 bg-amber-50 dark:bg-amber-500/10', title: 'Instant Results', desc: 'See the correct answer the moment you pick an option. No waiting, no refresh.' },
    PORTAL_LINKS_ENABLED
      ? { icon: Award, iconCls: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10', title: 'Auto-Certificates', desc: 'Pass a Quiz and get a verifiable certificate — download or share instantly.' }
      : { icon: Briefcase, iconCls: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10', title: 'Jobs & Exam Guides', desc: 'Latest job openings and preparation articles for Pakistani exams, in one place.' },
    { icon: BookOpen, iconCls: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10', title: `${totalMCQs.toLocaleString()}+ Questions`, desc: 'Subject-wise MCQs with easy, medium and hard levels and instant answers.' },
    { icon: Smartphone, iconCls: 'text-gray-500 bg-gray-100 dark:bg-gray-500/10', title: 'Mobile-First', desc: 'Built for slower connections. Loads fast and stays usable on any device.' },
    { icon: Bot, iconCls: 'text-[#7c3aed] bg-purple-50 dark:bg-purple-500/10', title: 'AI Study Assistant', desc: 'Geni answers your doubts in plain Urdu or English, 24/7.' },
    { icon: Lock, iconCls: 'text-[#1e3a5f] bg-gray-100 dark:bg-white/5 dark:text-gray-300', title: '100% Free', desc: 'No subscription, no paywalls, no signup. Everything is free to use.' },
  ];

  return (
    <section className="py-16 px-4 bg-white dark:bg-[#1e293b]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">Why TestGenius</span>
          <h2 className={`${playfair.className} text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3`}>Everything you need. Nothing you don&apos;t.</h2>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="p-5 bg-gray-50 dark:bg-[#0f172a] rounded-2xl border border-gray-100 dark:border-gray-700 hover:border-purple-200 dark:hover:border-purple-700 transition">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${f.iconCls}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-[#1e3a5f] dark:text-white mb-1">{f.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
