import { BookOpen, Timer, BarChart3, Award, ArrowRight, Newspaper, Briefcase } from 'lucide-react';
import { PORTAL_LINKS_ENABLED } from '../../lib/siteConfig';
import { playfair } from '../../lib/fonts';
import Reveal from './Reveal';

// Previously described a single generic "Register → Quiz → Certificate"
// flow that didn't actually mention Practice mode at all — a real gap
// flagged in the homepage content audit, since Practice (untimed, no
// certificate, retake anytime) is a whole separate mode from Quiz
// (timed, certificate on passing) and neither the copy nor the step
// count reflected that. This now walks through both modes plus results
// and certificate as 4 distinct steps, matching the Figma structure.
const stepsFull = [
  {
    icon: BookOpen,
    badge: 'Practice Mode',
    badgeCls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
    step: '01',
    title: 'Browse & Practice Freely',
    desc: 'Pick any category, attempt MCQs at your own pace. No timer. Retake as many times as you like. No certificate — just learning.',
  },
  {
    icon: Timer,
    badge: 'Quiz Mode',
    badgeCls: 'bg-purple-100 text-[#7c3aed] dark:bg-purple-900/40 dark:text-purple-300',
    step: '02',
    title: 'Take a Timed Quiz',
    desc: 'Ready to test yourself? Start a Quiz. Timer runs, no going back. Score above 60% and a certificate is issued automatically.',
  },
  {
    icon: BarChart3,
    badge: 'Results',
    badgeCls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
    step: '03',
    title: 'See Your Score Instantly',
    desc: 'Your results appear the moment you submit. Detailed breakdown by topic so you know exactly where to focus next.',
  },
  {
    icon: Award,
    badge: 'Certificate',
    badgeCls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
    step: '04',
    title: 'Download Your Certificate',
    desc: 'Passing certificates are timestamped, verifiable, and shareable. Add them to your CV or WhatsApp status.',
  },
];

// What the site offers right now: free practice, exam-prep articles and jobs.
const stepsNow = [
  { icon: BookOpen, badge: 'Practice', badgeCls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400', step: '01', title: 'Pick a Subject', desc: 'Browse categories for NTS, CSS, PPSC, FPSC and more, then open the subject you are preparing.' },
  { icon: BarChart3, badge: 'Free Practice', badgeCls: 'bg-purple-100 text-[#7c3aed] dark:bg-purple-900/40 dark:text-purple-300', step: '02', title: 'Practice MCQs Instantly', desc: 'Attempt a mix of easy, medium and hard questions with instant answers. No timer, no signup, repeat as often as you like.' },
  { icon: Newspaper, badge: 'Articles', badgeCls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400', step: '03', title: 'Read Exam Guides', desc: 'Syllabus, preparation tips and exam news written for Pakistani test takers, linked to the subjects you practice.' },
  { icon: Briefcase, badge: 'Jobs', badgeCls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400', step: '04', title: 'Find Job Openings', desc: 'Browse the latest jobs with last dates and eligibility, and apply through the employer’s own channel.' },
];

export default function HowItWorks() {
  const steps = PORTAL_LINKS_ENABLED ? stepsFull : stepsNow;
  return (
    <section className="py-16 px-4 bg-gray-50 dark:bg-[#0f172a]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">How It Works</span>
          <h2 className={`${playfair.className} text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3`}>{PORTAL_LINKS_ENABLED ? 'Practice. Test. Certify.' : 'Practice. Read. Apply.'}</h2>
          <p className="text-gray-600 dark:text-gray-400">{PORTAL_LINKS_ENABLED ? 'Two modes. One platform. Zero cost.' : 'MCQs, guides and jobs. One website. Zero cost.'}</p>
        </Reveal>

        <div className="flex flex-col lg:flex-row items-stretch gap-4 lg:gap-0">
          {steps.map((step, i) => (
            <div key={step.step} className="flex-1 flex items-stretch">
              <div className="flex-1 bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-6 relative">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl bg-gray-50 dark:bg-[#0f172a] border border-gray-100 dark:border-gray-700 flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-[#1e3a5f] dark:text-white" />
                  </div>
                  <span className="text-3xl font-bold text-gray-100 dark:text-gray-700 leading-none">{step.step}</span>
                </div>
                <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold mb-3 ${step.badgeCls}`}>{step.badge}</span>
                <h3 className="text-base font-semibold text-[#1e3a5f] dark:text-white mb-1.5">{step.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden lg:flex items-center justify-center px-3 flex-shrink-0">
                  <ArrowRight className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
