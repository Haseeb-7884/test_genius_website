import { Award, Brain, CheckCircle2 } from 'lucide-react';
import PortalLink from '../layout/PortalLink';

interface HeroProps {
  usersCount: number;
  totalMCQs: number;
  certificatesCount: number;
  avgPassRate: number;
}

// "Light + Stats" layout — chosen from 3 Figma Make options specifically
// because it puts the platform's real numbers (verified MCQs, students,
// certificates, pass rate) right in the hero instead of behind a scroll,
// and leads with what the platform actually IS (an NTS/CSS/university-
// admission MCQ hub) rather than generic "master any subject" copy.
export default function Hero({ usersCount, totalMCQs, certificatesCount, avgPassRate }: HeroProps) {
  const statCards = [
    { label: 'Verified MCQs', value: `${totalMCQs.toLocaleString()}+` },
    { label: 'Active Students', value: `${usersCount.toLocaleString()}+` },
    { label: 'Certificates Issued', value: certificatesCount.toLocaleString() },
    { label: 'Average Pass Rate', value: `${avgPassRate}%` },
  ];

  return (
    <section className="relative pt-20 pb-16 px-4 bg-white dark:bg-[#0f172a] overflow-hidden">
      <div className="max-w-6xl mx-auto relative">
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-16 items-center">
          <div>
            <span
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-5 animate-fade-up"
              style={{ animationDelay: '0ms' }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              {usersCount.toLocaleString()}+ students already learning
            </span>

            <h1
              className="text-4xl sm:text-5xl md:text-[3.2rem] font-bold text-[#1e3a5f] dark:text-white mb-6 leading-[1.1] tracking-tight animate-fade-up"
              style={{ animationDelay: '100ms' }}
            >
              Pakistan&apos;s MCQ Hub for{' '}
              <span className="italic bg-gradient-to-r from-[#7c3aed] to-[#9333ea] bg-clip-text text-transparent">
                Serious
              </span>{' '}
              Exam Prep
            </h1>

            <p className="text-lg text-gray-600 dark:text-gray-300 mb-6 leading-relaxed max-w-xl animate-fade-up" style={{ animationDelay: '200ms' }}>
              Practice {totalMCQs.toLocaleString()}+ verified questions for NTS, CSS, university admissions, and
              more. Take a Quiz, score above 60%, and download a verifiable certificate — all free.
            </p>

            <ul className="mb-8 space-y-2.5 animate-fade-up" style={{ animationDelay: '250ms' }}>
              {[
                'Instant results after every attempt',
                'Auto-issued certificates on passing',
                'Practice mode — no timer, retake anytime',
              ].map((line) => (
                <li key={line} className="flex items-center gap-2.5 text-sm text-gray-700 dark:text-gray-300">
                  <span className="w-5 h-5 rounded-full bg-[#7c3aed] flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  </span>
                  {line}
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-4 mb-10 animate-fade-up" style={{ animationDelay: '300ms' }}>
              <PortalLink
                href="/register"
                className="group px-8 py-3.5 bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white rounded-xl hover:scale-[1.03] active:scale-[0.98] transition-all font-semibold flex items-center justify-center gap-2 shadow-lg shadow-purple-300/50 dark:shadow-purple-900/30"
              >
                Register Free →
              </PortalLink>
              <PortalLink
                href="/login"
                className="px-8 py-3.5 border-2 border-[#1e3a5f] dark:border-purple-400 text-[#1e3a5f] dark:text-purple-400 rounded-xl hover:bg-[#1e3a5f] hover:text-white dark:hover:bg-purple-400 dark:hover:text-white transition font-semibold text-center"
              >
                Sign In
              </PortalLink>
            </div>

            {/* Stats strip — real numbers, same data the Stats section
                below uses, just surfaced immediately in the hero itself. */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-up" style={{ animationDelay: '350ms' }}>
              {statCards.map((s) => (
                <div key={s.label} className="bg-gray-50 dark:bg-[#1e293b] border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-3 text-center">
                  <p className="text-xl font-bold text-[#1e3a5f] dark:text-white">{s.value}</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right side — layered quiz-card mockup, NTS-flavored content to
              match the "Pakistan's MCQ Hub" positioning above. */}
          <div className="hidden lg:block animate-fade-up" style={{ animationDelay: '450ms' }}>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-[#7c3aed]/20 to-[#1e3a5f]/10 blur-2xl rounded-[2rem] scale-95" />
              <div className="absolute inset-0 bg-white/60 dark:bg-[#161f33] rounded-2xl border border-gray-100 dark:border-white/10 rotate-3 translate-x-3 translate-y-3" />

              <div className="relative bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl p-6 border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] rounded-lg flex items-center justify-center flex-shrink-0">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1e3a5f] dark:text-white text-sm">NTS General Knowledge</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Quiz mode • Certificate on pass</p>
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    The Indus Valley Civilization was primarily located in which modern-day country?
                  </p>
                  {[
                    { label: 'India', state: 'wrong' },
                    { label: 'Pakistan', state: 'correct' },
                    { label: 'Afghanistan', state: 'neutral' },
                    { label: 'Iran', state: 'neutral' },
                  ].map((opt, i) => (
                    <div
                      key={opt.label}
                      className={`px-3 py-2 rounded-lg text-sm flex items-center justify-between ${
                        opt.state === 'correct'
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                          : opt.state === 'wrong'
                          ? 'bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400 line-through'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <span>{String.fromCharCode(65 + i)}. {opt.label}</span>
                      {opt.state === 'correct' && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
                  <span>Time left: 1:42</span>
                  <span className="px-3 py-1.5 rounded-lg bg-[#7c3aed] text-white font-medium">Next →</span>
                </div>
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
