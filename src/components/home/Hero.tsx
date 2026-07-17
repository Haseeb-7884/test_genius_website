import Link from 'next/link';
import { ArrowRight, Award, Brain } from 'lucide-react';

export default function Hero({ usersCount }: { usersCount: number }) {
  return (
    <section className="relative pt-20 pb-20 px-4 bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] overflow-hidden">
      <div className="absolute top-10 right-10 w-72 h-72 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-blob-1 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-300/20 dark:bg-blue-500/10 rounded-full blur-3xl animate-blob-2 pointer-events-none" />

      <div className="max-w-6xl mx-auto relative">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-4 animate-fade-up" style={{ animationDelay: '0ms' }}>
              🎓 Free MCQ Learning Platform
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-[#1e3a5f] dark:text-white mb-6 leading-tight animate-fade-up" style={{ animationDelay: '100ms' }}>
              Master Any Subject with{' '}
              <span className="bg-gradient-to-r from-[#7c3aed] to-[#1e3a5f] dark:from-[#7c3aed] dark:to-white bg-clip-text text-transparent">TestGenius</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed animate-fade-up" style={{ animationDelay: '200ms' }}>
              Take dynamic MCQ quizzes created by experts, track your progress in real-time, and earn verified certificates. Browse categories, read expert articles, and find jobs — free to join.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-up" style={{ animationDelay: '300ms' }}>
              {/* /register lives in the React app — plain <a> for a real cross-app navigation */}
              <a href="/register" className="px-8 py-3 bg-[#7c3aed] text-white rounded-lg hover:bg-[#6d28d9] hover:scale-[1.03] active:scale-[0.98] transition-all font-medium flex items-center justify-center gap-2 shadow-lg shadow-purple-200 dark:shadow-none">
                Start Learning Free <ArrowRight className="w-5 h-5" />
              </a>
              <Link href="/categories" className="px-8 py-3 border-2 border-[#1e3a5f] dark:border-purple-400 text-[#1e3a5f] dark:text-purple-400 rounded-lg hover:bg-[#1e3a5f] hover:text-white dark:hover:bg-purple-400 dark:hover:text-white transition font-medium text-center">
                Browse Categories
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-6">
              <div className="flex -space-x-2">
                {['A', 'B', 'C', 'D'].map((l) => (
                  <div key={l} className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] flex items-center justify-center text-white text-xs font-bold border-2 border-white dark:border-gray-800">{l}</div>
                ))}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <span className="font-bold text-[#1e3a5f] dark:text-white">{usersCount}+</span> students already learning
              </p>
            </div>
          </div>

          <div className="hidden md:block animate-fade-up" style={{ animationDelay: '400ms' }}>
            <div className="relative">
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl p-6 border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] rounded-lg flex items-center justify-center">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#1e3a5f] dark:text-white text-sm">Sample Practice Quiz</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">10 Questions • 15 mins</p>
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">What is 15 + 27?</p>
                  {['38', '42', '45', '40'].map((opt, i) => (
                    <div key={i} className={`px-3 py-2 rounded-lg text-sm cursor-pointer transition ${i === 1 ? 'bg-[#7c3aed] text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>
                      {String.fromCharCode(65 + i)}. {opt}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Question 3 of 10</span>
                  <div className="flex gap-1">
                    {[...Array(10)].map((_, i) => (
                      <div key={i} className={`w-2 h-2 rounded-full ${i < 3 ? 'bg-[#7c3aed]' : 'bg-gray-200 dark:bg-gray-600'}`} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-pulse-soft">✓ Correct!</div>
              <div className="absolute -bottom-4 -left-4 bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-3 border border-gray-100 dark:border-gray-700">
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