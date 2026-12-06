import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpenCheck, Newspaper, Briefcase, ShieldCheck, Target, Heart, Zap, Users, ArrowRight, GraduationCap, Code2, BadgeCheck, Quote } from 'lucide-react';
import { ldJson, breadcrumbLd, SITE_URL } from '../../lib/structuredData';
import Reveal from '../../components/home/Reveal';
import { playfair } from '../../lib/fonts';

export const metadata: Metadata = {
  title: 'About TestGenius',
  description: 'TestGenius is a free Pakistani platform for MCQ practice, exam-preparation articles and job listings, curated by our editorial team.',
  alternates: { canonical: '/about' },
  openGraph: { title: 'About TestGenius', url: '/about', type: 'website' },
};

const offers = [
  { icon: BookOpenCheck, title: 'Free MCQ practice', text: 'Subject-wise questions for NTS, CSS, PPSC, FPSC and university admissions with instant answers and no signup.', href: '/categories', cta: 'Browse categories', grad: 'from-purple-500 to-indigo-600' },
  { icon: Newspaper, title: 'Exam-prep articles', text: 'Syllabus breakdowns, test patterns and preparation plans written for Pakistani test takers.', href: '/blog', cta: 'Read articles', grad: 'from-sky-500 to-blue-600' },
  { icon: Briefcase, title: 'Verified job listings', text: 'Government and private openings with last dates and how to apply, linked to the original announcement.', href: '/jobs', cta: 'See jobs', grad: 'from-emerald-500 to-teal-600' },
];

const values = [
  { icon: Target, title: 'Accuracy first', text: 'Every question, article and job post is reviewed before it goes live, and corrections are made quickly.' },
  { icon: Heart, title: 'Free for everyone', text: 'No paywalls and no account needed. Quality exam preparation should not depend on what you can pay.' },
  { icon: Zap, title: 'Built for mobile', text: 'Fast pages that work on slow connections and mid-range phones, where most of our learners are.' },
  { icon: Users, title: 'Made for Pakistan', text: 'Content shaped around the exams, subjects and departments that matter to learners here.' },
];

const founderQualifications = ['CMA Finalist', 'MS Project Management', 'LLB', 'MBA Finance', 'BBA'];
const developerQualifications = ['BS Information Technology', 'Full Stack Developer'];
// Put the founder's photo in /public (e.g. /founder.jpg) and set this path; until then initials are shown.
const FOUNDER_PHOTO: string | null = '/founder.jpg';
const DEVELOPER_PHOTO: string | null = '/usman.jpg';
// Founder's message. DRAFT based on the site's own mission text - confirm or replace it with Muhammad Adnan's approved wording before publishing.
const FOUNDER_MESSAGE = [
  'Competitive exams decide careers, yet good preparation material is often scattered, outdated or expensive.',
  'We built TestGenius to bring practice questions, clear guides and verified job announcements into one place, free for every candidate, so that a fair start does not depend on what you can pay.',
];

const steps = [
  ['Collect', 'We gather questions, syllabi and announcements from official and trusted sources.'],
  ['Review', 'The editorial team checks answers, facts, dates and wording before publishing.'],
  ['Publish', 'Content goes live with clear subjects, categories and dates so it is easy to find.'],
  ['Improve', 'Reader reports help us fix mistakes and update pages as exams and jobs change.'],
];

export default function AboutPage() {
  const ld = [
    { '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About TestGenius', url: `${SITE_URL}/about` },
    breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]),
    {
      '@context': 'https://schema.org', '@type': 'Person', name: 'Muhammad Adnan', jobTitle: 'Founder, TestGenius',
      worksFor: { '@type': 'Organization', name: 'TestGenius', url: SITE_URL },
      hasCredential: founderQualifications.map((q) => ({ '@type': 'EducationalOccupationalCredential', name: q })),
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#1e3a5f] via-[#2b2f77] to-[#7c3aed] text-white">
        <div className="absolute -top-24 -right-16 w-96 h-96 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-96 h-96 rounded-full bg-purple-300/20 blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/15 text-sm font-medium mb-5">About us</span>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">Helping Pakistan prepare,<br className="hidden md:block" /> one question at a time</h1>
          <p className="max-w-2xl mx-auto text-purple-100 text-base md:text-lg">
            TestGenius is a free platform for MCQ practice, exam-preparation articles and job listings,
            built for students and job seekers across Pakistan.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Link prefetch={false} href="/categories" className="px-6 py-3 rounded-xl bg-white text-[#1e3a5f] font-semibold hover:bg-gray-100 transition">Start practicing</Link>
            <Link prefetch={false} href="/contact" className="px-6 py-3 rounded-xl border border-white/40 text-white font-semibold hover:bg-white/10 transition">Contact us</Link>
          </div>
        </div>
      </div>

      {/* Founder */}
      <section id="founder" className="relative overflow-hidden py-16 px-4 sm:px-6 bg-gray-50 dark:bg-[#0b1224] border-b border-gray-100 dark:border-gray-800">
        <div className="absolute top-8 right-10 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto">
          <Reveal className="text-center mb-10">
            <span className="inline-block px-3 py-1 rounded-full bg-purple-100 dark:bg-white/10 text-[#7c3aed] dark:text-purple-200 text-xs font-semibold uppercase tracking-wider mb-3">Leadership</span>
            <h2 className={`${playfair.className} text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white`}>Meet the <span className="italic text-[#7c3aed]">Founder</span></h2>
          </Reveal>

          <Reveal>
            <div className="grid lg:grid-cols-[340px_1fr] gap-0 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] shadow-xl">
              <div className="relative min-h-[320px] lg:min-h-full bg-gradient-to-br from-[#1e3a5f] via-[#2b2f77] to-[#7c3aed]">
                {FOUNDER_PHOTO ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={FOUNDER_PHOTO} alt="Muhammad Adnan, founder of TestGenius" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className={`${playfair.className} absolute inset-0 flex items-center justify-center text-8xl font-bold text-white/90`} aria-hidden="true">MA</div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-6 pt-16 pb-5 text-center lg:text-left">
                  <h3 className="text-2xl font-bold text-white">Muhammad Adnan</h3>
                  <p className="inline-flex items-center gap-1.5 text-sm text-purple-200 mt-0.5"><BadgeCheck className="w-4 h-4" /> Founder, TestGenius</p>
                </div>
              </div>

              <div className="p-6 sm:p-10 flex flex-col">
                <Quote className="w-10 h-10 text-[#7c3aed]/40 mb-3" aria-hidden="true" />
                <div className={`${playfair.className} space-y-3 text-lg sm:text-xl leading-relaxed text-[#1e3a5f] dark:text-gray-100`}>
                  {FOUNDER_MESSAGE.map((line) => <p key={line}>{line}</p>)}
                </div>
                <p className="mt-5 text-sm font-semibold text-[#7c3aed] dark:text-purple-200">— Muhammad Adnan, Founder</p>

                <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-300 mb-3"><GraduationCap className="w-4 h-4 text-[#7c3aed]" /> Qualifications</div>
                  <ul className="flex flex-wrap gap-2">
                    {founderQualifications.map((q) => (
                      <li key={q} className="px-3.5 py-1.5 rounded-full bg-purple-50 dark:bg-white/10 border border-purple-100 dark:border-white/15 text-sm font-medium text-[#1e3a5f] dark:text-white">{q}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal className="mt-5">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] px-5 py-4 text-center sm:text-left">
              <div className="flex items-center gap-3">
                {DEVELOPER_PHOTO ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={DEVELOPER_PHOTO} alt="Muhammad Usman, website developer" className="w-11 h-11 rounded-xl object-cover flex-shrink-0 ring-2 ring-purple-200 dark:ring-white/20" />
                ) : (
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-[#7c3aed] text-white flex items-center justify-center flex-shrink-0"><Code2 className="w-5 h-5" /></span>
                )}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Website developed by</p>
                  <p className="font-bold text-[#1e3a5f] dark:text-white leading-tight">Muhammad Usman</p>
                </div>
              </div>
              <ul className="flex flex-wrap justify-center gap-2">
                {developerQualifications.map((q) => (
                  <li key={q} className="px-3 py-1 rounded-full bg-purple-50 dark:bg-white/10 text-xs font-medium text-[#7c3aed] dark:text-purple-200">{q}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-14 text-center">
        <Reveal>
          <h2 className="text-2xl md:text-3xl font-bold text-[#1e3a5f] dark:text-white mb-4">Our mission</h2>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-base md:text-lg">
            Competitive exams decide careers, yet good preparation material is often scattered, outdated or
            expensive. We bring practice questions, clear guides and summarized official job announcements into one place,
            free to read and easy to use, so every candidate gets a fair start.
          </p>
        </Reveal>
      </section>

      {/* What we offer */}
      <section className="bg-gray-50 dark:bg-[#0b1224] py-14 border-y border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-[#1e3a5f] dark:text-white mb-10">What you will find here</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {offers.map((o) => (
              <Link prefetch={false} key={o.title} href={o.href} className="group bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-6 hover:shadow-xl hover:-translate-y-1 transition">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${o.grad} flex items-center justify-center mb-4 shadow-lg`}>
                  <o.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-lg text-[#1e3a5f] dark:text-white mb-2">{o.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">{o.text}</p>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#7c3aed] group-hover:gap-2 transition-all">{o.cta} <ArrowRight className="w-4 h-4" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-[#1e3a5f] dark:text-white mb-10">What we stand for</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-6">
              <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center mb-3">
                <v.icon className="w-5 h-5 text-[#7c3aed]" />
              </div>
              <h3 className="font-semibold text-[#1e3a5f] dark:text-white mb-1.5">{v.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How we work */}
      <section className="bg-gray-50 dark:bg-[#0b1224] py-14 border-y border-gray-100 dark:border-gray-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-[#1e3a5f] dark:text-white mb-3">How we keep content reliable</h2>
          <p className="text-center text-gray-600 dark:text-gray-300 mb-10 flex items-center justify-center gap-2"><ShieldCheck className="w-5 h-5 text-emerald-500" /> Reviewed by the TestGenius editorial team</p>
          <ol className="grid sm:grid-cols-2 gap-5">
            {steps.map(([t, d], i) => (
              <li key={t} className="flex gap-4 bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                <span className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-[#7c3aed] text-white font-bold flex items-center justify-center">{i + 1}</span>
                <div>
                  <h3 className="font-semibold text-[#1e3a5f] dark:text-white">{t}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-8 max-w-2xl mx-auto">
            Job listings link to the original announcement where available. Please confirm details with the
            employer before applying. See our <Link prefetch={false} href="/editorial-policy" className="text-[#7c3aed] hover:underline">Editorial Policy</Link>,{' '}
            <Link prefetch={false} href="/privacy" className="text-[#7c3aed] hover:underline">Privacy Policy</Link> and{' '}
            <Link prefetch={false} href="/disclaimer" className="text-[#7c3aed] hover:underline">Disclaimer</Link>.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-3xl bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white text-center px-6 py-10">
          <h2 className="text-2xl font-bold mb-2">Found a mistake or have a suggestion?</h2>
          <p className="text-purple-100 mb-6">Tell us and we will review and fix it.</p>
          <Link prefetch={false} href="/contact" className="inline-block px-7 py-3 rounded-xl bg-white text-[#1e3a5f] font-semibold hover:bg-gray-100 transition">Get in touch</Link>
        </div>
      </section>
    </>
  );
}
