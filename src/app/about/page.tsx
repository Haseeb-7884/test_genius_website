import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpenCheck, Newspaper, Briefcase, ShieldCheck, Target, Heart, Zap, Users, ArrowRight, GraduationCap, Code2, BadgeCheck, Quote, MessageSquare } from 'lucide-react';
import { ldJson, breadcrumbLd, SITE_URL } from '../../lib/structuredData';
import Reveal from '../../components/home/Reveal';
import { AUTHOR_PATH } from '../../lib/author';

export const metadata: Metadata = {
  // The layout adds "| TestGenius", so the brand appears only once: "About Us | TestGenius".
  title: 'About Us',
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
// Photos live in /public. Set a path to null to show initials instead.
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

// One layout rhythm for every section: same vertical padding, same container width, same heading block,
// alternating white / light-grey backgrounds - so no section looks bigger or smaller than its neighbours.
const SECTION = 'py-12 sm:py-16 px-4 sm:px-6';
const WHITE = 'bg-white dark:bg-[#0f172a]';
const GREY = 'bg-gray-50 dark:bg-[#0b1224] border-y border-gray-100 dark:border-gray-800';
// Four short points taken from the mission text (no new claims).
const MISSION_POINTS = [
  { icon: Users, title: 'For every candidate', text: 'NTS, CSS, PPSC, FPSC, MDCAT and admission tests.', tint: 'bg-purple-100 text-[#7c3aed] dark:bg-purple-500/20 dark:text-purple-300' },
  { icon: Heart, title: 'Always free', text: 'No fees, no paywalls and no account needed.', tint: 'bg-pink-100 text-pink-600 dark:bg-pink-500/20 dark:text-pink-300' },
  { icon: Zap, title: 'Updated regularly', text: 'New MCQs, guides and job listings added often.', tint: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300' },
  { icon: BadgeCheck, title: 'Mistakes corrected', text: 'Every reported error is reviewed and fixed.', tint: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300' },
];

const CARD = 'rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-5 sm:p-6';

function SectionHead({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: string }) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
      {eyebrow && <span className="inline-block px-3 py-1 rounded-full bg-purple-100 dark:bg-white/10 text-[#7c3aed] dark:text-purple-200 text-xs font-semibold uppercase tracking-wider mb-3">{eyebrow}</span>}
      <h2 className="text-2xl sm:text-3xl font-bold text-[#1e3a5f] dark:text-white">{title}</h2>
      {sub && <p className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">{sub}</p>}
    </div>
  );
}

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
      <header className="relative overflow-hidden bg-gradient-to-br from-[#1e3a5f] via-[#2b2f77] to-[#7c3aed] text-white">
        <div className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-purple-300/20 blur-3xl pointer-events-none" />
        <div className="relative max-w-3xl lg:max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/15 text-xs sm:text-sm font-medium mb-4 sm:mb-5">About us</span>
          {/* Large screens: heading on one line, and the description below spans about the same width, so the two line up. */}
          <h1 className="text-[1.75rem] sm:text-4xl lg:text-5xl xl:text-[2.25rem] xl:whitespace-nowrap font-bold leading-[1.2] tracking-tight mb-4 [text-wrap:balance]">
            Helping Pakistan prepare, one question at a time
          </h1>
          <p className="max-w-xl lg:max-w-3xl xl:max-w-[50rem] mx-auto text-purple-100 text-sm sm:text-base lg:text-lg leading-relaxed [text-wrap:pretty]">
            TestGenius is a free platform for MCQ practice, exam-preparation articles and job listings,
            built for students and job seekers across Pakistan.
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-6 sm:mt-9 max-w-[15.5rem] sm:max-w-md lg:max-w-xs mx-auto">
            <Link prefetch={false} href="/categories" className="px-2 sm:px-6 py-2 sm:py-3 lg:py-2.5 rounded-xl bg-white text-[#1e3a5f] text-sm sm:text-base lg:text-[15px] font-semibold text-center hover:bg-gray-100 transition">Start practicing</Link>
            <Link prefetch={false} href="/contact" className="px-2 sm:px-6 py-2 sm:py-3 lg:py-2.5 rounded-xl border border-white/40 text-white text-sm sm:text-base lg:text-[15px] font-semibold text-center hover:bg-white/10 transition">Contact us</Link>
          </div>
        </div>
      </header>

      {/* Founder */}
      <section id="founder" className={`${SECTION} ${WHITE}`}>
        <div className="max-w-5xl mx-auto">
          <SectionHead eyebrow="Leadership" title="Meet the Founder" />
          <Reveal>
            <div className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] shadow-sm overflow-hidden">
              {/* Phones / tablets: compact photo header. Laptops and larger: full portrait panel with the photo filling it. */}
              <div className="grid sm:grid-cols-[190px_1fr] lg:grid-cols-[340px_1fr]">
                {/* Photo + name */}
                <div className="relative flex flex-row sm:flex-col items-center sm:justify-center sm:text-center gap-4 sm:gap-3 px-5 py-5 sm:px-6 sm:py-8 lg:p-0 lg:block lg:min-h-[400px] bg-gradient-to-br from-[#1e3a5f] via-[#2b2f77] to-[#7c3aed] text-white overflow-hidden">
                  <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-white/10 blur-2xl pointer-events-none lg:hidden" />
                  {FOUNDER_PHOTO ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={FOUNDER_PHOTO} alt="Muhammad Adnan, founder of TestGenius" className="relative w-20 h-20 sm:w-28 sm:h-28 flex-shrink-0 rounded-full object-cover ring-4 ring-white/30 shadow-xl lg:absolute lg:inset-0 lg:w-full lg:h-full lg:rounded-none lg:ring-0 lg:shadow-none" />
                  ) : (
                    <div className="relative w-20 h-20 sm:w-28 sm:h-28 flex-shrink-0 rounded-full bg-white/15 ring-4 ring-white/30 flex items-center justify-center text-3xl sm:text-4xl font-bold lg:absolute lg:inset-0 lg:w-full lg:h-full lg:rounded-none lg:ring-0 lg:text-8xl" aria-hidden="true">MA</div>
                  )}
                  <div className="relative min-w-0 lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-gradient-to-t lg:from-black/75 lg:via-black/40 lg:to-transparent lg:px-6 lg:pt-20 lg:pb-6 lg:text-left">
                    <h3 className="text-xl lg:text-2xl font-bold leading-snug">Muhammad Adnan</h3>
                    <p className="inline-flex items-center gap-1.5 text-sm text-purple-200 mt-1"><BadgeCheck className="w-4 h-4 flex-shrink-0" /> Founder, TestGenius</p>
                    <Link prefetch={false} href={AUTHOR_PATH} className="block w-fit text-xs sm:text-sm font-semibold text-white underline underline-offset-2 mt-1.5 hover:text-purple-100">View author profile →</Link>
                  </div>
                </div>

                {/* Message + qualifications */}
                <div className="p-5 sm:p-6 lg:p-10 flex flex-col justify-center">
                  <Quote className="w-8 h-8 text-[#7c3aed]/40 mb-3" aria-hidden="true" />
                  <div className="space-y-3 text-[15px] sm:text-base lg:text-lg leading-relaxed text-[#1e3a5f] dark:text-gray-100">
                    {FOUNDER_MESSAGE.map((line) => <p key={line}>{line}</p>)}
                  </div>
                  <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-300 mb-3">
                      <GraduationCap className="w-4 h-4 text-[#7c3aed]" /> Qualifications
                    </div>
                    <ul className="flex flex-wrap gap-2">
                      {founderQualifications.map((q) => (
                        <li key={q} className="px-3 py-1 rounded-full bg-purple-50 dark:bg-white/10 border border-purple-100 dark:border-white/15 text-xs sm:text-sm font-medium text-[#1e3a5f] dark:text-white">{q}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Website developer - its own card, with space above it */}
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center gap-4 sm:gap-5 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-5 sm:p-6 shadow-sm text-center sm:text-left">
              {DEVELOPER_PHOTO ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={DEVELOPER_PHOTO} alt="Muhammad Usman, website developer" className="w-20 h-20 rounded-2xl object-cover flex-shrink-0 ring-4 ring-purple-100 dark:ring-white/15" />
              ) : (
                <span className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-[#7c3aed] text-white flex items-center justify-center flex-shrink-0"><Code2 className="w-8 h-8" /></span>
              )}
              <div className="min-w-0 flex-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7c3aed]"><Code2 className="w-3.5 h-3.5" /> Website developed by</p>
                <h3 className="text-lg sm:text-xl font-bold text-[#1e3a5f] dark:text-white mt-0.5">Muhammad Usman</h3>
                <ul className="flex flex-wrap justify-center sm:justify-start gap-2 mt-2.5">
                  {developerQualifications.map((q) => (
                    <li key={q} className="px-3 py-1 rounded-full bg-purple-50 dark:bg-white/10 border border-purple-100 dark:border-white/15 text-xs sm:text-sm font-medium text-[#1e3a5f] dark:text-white">{q}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission */}
      <section className={`${SECTION} ${GREY}`}>
        {/* Compact two-part layout: mission statement card + four short points (2x2 on every screen). */}
        <Reveal className="max-w-6xl mx-auto grid lg:grid-cols-5 gap-4 sm:gap-5 items-stretch">
          <div className="lg:col-span-3 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1e3a5f] via-[#2b2f77] to-[#7c3aed] text-white p-5 sm:p-7 shadow-lg shadow-purple-900/10">
            <div className="absolute -top-16 -right-12 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="relative flex items-center gap-3 mb-3 sm:mb-4">
              <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0"><Target className="w-5 h-5 sm:w-6 sm:h-6" /></span>
              <h2 className="text-xl sm:text-2xl font-bold">Our mission</h2>
            </div>
            <p className="relative text-purple-50/95 leading-relaxed text-sm sm:text-base">
              TestGenius is for students and job seekers preparing for NTS, CSS, PPSC, FPSC, MDCAT and university
              admission tests across Pakistan. Everything on the site is free to use and needs no account. New MCQs,
              preparation guides and job listings are added regularly, and every reported mistake is reviewed and
              corrected, so the material you practise with stays accurate and current.
            </p>
          </div>
          <ul className="lg:col-span-2 grid grid-cols-2 gap-3 sm:gap-4">
            {MISSION_POINTS.map(({ icon: Icon, title, text, tint }) => (
              <li key={title} className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-3.5 sm:p-4 flex flex-col gap-2 shadow-sm">
                <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${tint}`}><Icon className="w-[18px] h-[18px]" /></span>
                <h3 className="text-sm sm:text-[15px] font-bold text-[#1e3a5f] dark:text-white leading-snug">{title}</h3>
                <p className="text-xs sm:text-[13px] text-gray-500 dark:text-gray-400 leading-snug">{text}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* What we offer */}
      <section className={`${SECTION} ${WHITE}`}>
        <div className="max-w-6xl mx-auto">
          <SectionHead title="What you will find here" />
          <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
            {offers.map((o) => (
              <Link prefetch={false} key={o.title} href={o.href} className={`${CARD} group flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition`}>
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${o.grad} flex items-center justify-center mb-4`}>
                  <o.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-lg text-[#1e3a5f] dark:text-white mb-1.5">{o.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4 flex-1">{o.text}</p>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#7c3aed] group-hover:gap-2 transition-all">{o.cta} <ArrowRight className="w-4 h-4" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className={`${SECTION} ${GREY}`}>
        <div className="max-w-6xl mx-auto">
          <SectionHead title="What we stand for" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {values.map((v) => (
              <div key={v.title} className={CARD}>
                <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-500/20 flex items-center justify-center mb-3">
                  <v.icon className="w-5 h-5 text-[#7c3aed]" />
                </div>
                <h3 className="font-semibold text-[#1e3a5f] dark:text-white mb-1">{v.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className={`${SECTION} ${WHITE}`}>
        <div className="max-w-6xl mx-auto">
          <SectionHead title="How we keep content reliable" sub="Reviewed by the TestGenius editorial team" />
          <ol className="grid sm:grid-cols-2 gap-4 sm:gap-5">
            {steps.map(([t, d], i) => (
              <li key={t} className={`${CARD} flex gap-4`}>
                <span className="flex-shrink-0 w-9 h-9 rounded-full bg-[#7c3aed] text-white font-bold flex items-center justify-center">{i + 1}</span>
                <div>
                  <h3 className="font-semibold text-[#1e3a5f] dark:text-white">{t}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 sm:mt-8 flex items-start gap-3 sm:gap-4 rounded-2xl border border-emerald-100 dark:border-emerald-500/20 bg-emerald-50/70 dark:bg-emerald-500/10 p-3.5 sm:p-5">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center flex-shrink-0"><ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" /></span>
            <div className="min-w-0">
              <h3 className="font-semibold text-[#1e3a5f] dark:text-white mb-1 text-sm sm:text-base">Good to know before you apply</h3>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Job listings link to the original announcement where available. Please confirm details with the employer before applying.
                Read our <Link prefetch={false} href="/editorial-policy" className="text-[#7c3aed] font-medium hover:underline">Editorial Policy</Link>,{' '}
                <Link prefetch={false} href="/privacy" className="text-[#7c3aed] font-medium hover:underline">Privacy Policy</Link> and{' '}
                <Link prefetch={false} href="/disclaimer" className="text-[#7c3aed] font-medium hover:underline">Disclaimer</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={`${SECTION} ${GREY}`}>
        <div className="relative overflow-hidden max-w-6xl mx-auto rounded-3xl bg-gradient-to-r from-[#1e3a5f] via-[#2b2f77] to-[#7c3aed] text-white px-4 sm:px-8 lg:px-12 py-5 sm:py-10">
          <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-white/10 blur-3xl pointer-events-none" />
          <div className="relative flex flex-col lg:flex-row items-center lg:justify-between gap-4 sm:gap-6 text-center lg:text-left">
            <div className="flex flex-col lg:flex-row items-center gap-2.5 sm:gap-4 lg:gap-5">
              <span className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center flex-shrink-0"><MessageSquare className="w-5 h-5 sm:w-7 sm:h-7" /></span>
              <div>
                <h2 className="text-base sm:text-2xl font-bold mb-1 sm:mb-1.5">Found a mistake or have a suggestion?</h2>
                <p className="text-purple-100 text-xs sm:text-base">Tell us and we will review and fix it.</p>
              </div>
            </div>
            <Link prefetch={false} href="/contact" className="inline-flex items-center justify-center gap-2 w-auto px-7 sm:px-8 py-2.5 sm:py-3 text-sm sm:text-base rounded-xl bg-white text-[#1e3a5f] font-semibold hover:bg-gray-100 transition flex-shrink-0">
              Get in touch <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
