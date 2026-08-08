import Link from 'next/link';
import { ArrowRight, Award, Brain, Star, CheckCircle2, Sparkles } from 'lucide-react';
import PortalLink from '../layout/PortalLink';

export default function Hero({ usersCount }: { usersCount: number }) {
  return (
    <section className="relative pt-24 pb-24 px-4 bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] overflow-hidden">
      {/* Ambient background — kept to the brand's two colors (purple/blue)
          instead of a third off-palette hue, and toned down further for
          dark mode where blurred color blobs read as murky rather than
          atmospheric against a dark backdrop. */}
      <div className="absolute top-10 right-10 w-72 h-72 bg-purple-300/20 dark:bg-purple-500/[0.07] rounded-full blur-3xl animate-blob-1 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-300/20 dark:bg-blue-500/[0.06] rounded-full blur-3xl animate-blob-2 pointer-events-none" />
      {/* Faint dot-grid texture — light mode only; on the dark gradient it
          just looked like noise/grime rather than texture. */}
      <div
        className="absolute inset-0 opacity-[0.4] dark:opacity-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(124,58,237,0.15) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'linear-gradient(to bottom, black, transparent 85%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 85%)',
        }}
      />

      <div className="max-w-6xl mx-auto relative">
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-16 items-center">
          <div>
            <span
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-5 animate-fade-up"
              style={{ animationDelay: '0ms' }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#7c3aed] opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7c3aed]" />
              </span>
              Free MCQ Learning Platform
            </span>

            <h1
              className="text-4xl sm:text-5xl md:text-[3.4rem] font-bold text-[#1e3a5f] dark:text-white mb-6 leading-[1.1] tracking-tight animate-fade-up"
              style={{ animationDelay: '100ms' }}
            >
              Master any subject.
              <br />
              Prove it with{' '}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-[#7c3aed] via-[#9333ea] to-[#1e3a5f] dark:to-white bg-clip-text text-transparent">
                  TestGenius
                </span>
                <svg
                  className="absolute -bottom-1.5 left-0 w-full text-purple-300/70 dark:text-purple-500/40"
                  viewBox="0 0 200 8"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M0 5 Q 50 0, 100 5 T 200 5" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
              </span>
              .
            </h1>

            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed max-w-xl animate-fade-up" style={{ animationDelay: '200ms' }}>
              Take dynamic MCQ quizzes built by experts, track your progress in real time, and walk away with a
              verified certificate. Plus expert articles and jobs — all in one place.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-fade-up" style={{ animationDelay: '300ms' }}>
              <PortalLink
                href="/register"
                className="group px-8 py-3.5 bg-[#7c3aed] text-white rounded-xl hover:bg-[#6d28d9] hover:scale-[1.03] active:scale-[0.98] transition-all font-semibold flex items-center justify-center gap-2 shadow-lg shadow-purple-300/50 dark:shadow-purple-900/30"
              >
                Start Learning Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </PortalLink>
              <Link
                href="/categories"
                className="px-8 py-3.5 border-2 border-[#1e3a5f] dark:border-purple-400 text-[#1e3a5f] dark:text-purple-400 rounded-xl hover:bg-[#1e3a5f] hover:text-white dark:hover:bg-purple-400 dark:hover:text-white transition font-semibold text-center"
              >
                Browse Categories
              </Link>
            </div>
            <p className="mt-3 text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1.5 animate-fade-up" style={{ animationDelay: '350ms' }}>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> No credit card needed — free forever for students.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 animate-fade-up" style={{ animationDelay: '400ms' }}>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2.5">
                  {['A', 'B', 'C', 'D'].map((l) => (
                    <div
                      key={l}
                      className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] flex items-center justify-center text-white text-xs font-bold border-2 border-white dark:border-[#0f172a] shadow-sm"
                    >
                      {l}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-bold text-[#1e3a5f] dark:text-white">{usersCount}+</span> students learning
                </p>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">Rated by learners</span>
              </div>
            </div>
          </div>

          {/* Right side — layered quiz-card mockup with more visual depth */}
          <div className="hidden lg:block animate-fade-up" style={{ animationDelay: '450ms' }}>
            <div className="relative">
              {/* Soft glow behind the stack */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#7c3aed]/20 to-[#1e3a5f]/10 blur-2xl rounded-[2rem] scale-95" />

              {/* Backing card, slightly rotated, peeking out for depth — a
                  solid tone in dark mode instead of a low-opacity wash,
                  which read as a smudgy grey ghost rather than a card. */}
              <div className="absolute inset-0 bg-white/60 dark:bg-[#161f33] rounded-2xl border border-gray-100 dark:border-white/10 rotate-3 translate-x-3 translate-y-3" />

              <div className="relative bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl p-6 border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] rounded-lg flex items-center justify-center flex-shrink-0">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1e3a5f] dark:text-white text-sm">Sample Practice Quiz</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">10 Questions • 15 mins</p>
                  </div>
                  <span className="ml-auto flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-full flex-shrink-0">
                    <Sparkles className="w-3 h-3" /> Live
                  </span>
                </div>
                <div className="space-y-2 mb-4">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">What is 15 + 27?</p>
                  {['38', '42', '45', '40'].map((opt, i) => (
                    <div
                      key={i}
                      className={`px-3 py-2 rounded-lg text-sm cursor-pointer transition flex items-center justify-between ${
                        i === 1 ? 'bg-[#7c3aed] text-white shadow-sm shadow-purple-300/50' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <span>{String.fromCharCode(65 + i)}. {opt}</span>
                      {i === 1 && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Question 3 of 10</span>
                  <div className="flex gap-1">
                    {[...Array(10)].map((_, i) => (
                      <div key={i} className={`w-2 h-2 rounded-full ${i < 3 ? 'bg-[#7c3aed]' : 'bg-gray-200 dark:bg-gray-600'}`} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 bg-green-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg shadow-green-900/20 animate-pulse-soft flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Correct!
              </div>
              <div className="absolute -bottom-5 -left-5 bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-3 border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-500" />
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Certificate Earned!</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
