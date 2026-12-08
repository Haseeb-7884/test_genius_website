import Link from 'next/link';
import { ChevronRight, Brain, BookOpen, BarChart2, Zap, Trophy, Award, Clock, Users } from 'lucide-react';
import { CategoryWithChildren, SubcategoryPoolStats } from '../../types';
import Reveal from './Reveal';

const categoryColors = [
  'from-blue-500 to-blue-700', 'from-green-500 to-green-700', 'from-purple-500 to-purple-700',
  'from-orange-500 to-orange-700', 'from-red-500 to-red-700', 'from-indigo-500 to-indigo-700',
];
const categoryIcons = [Brain, BookOpen, BarChart2, Zap, Trophy, Award, Clock, Users];

export default function Categories({ categoryTree, poolStats }: { categoryTree: CategoryWithChildren[]; poolStats: SubcategoryPoolStats[] }) {
  const mcqCountForCategory = (categoryId: string) =>
    poolStats.filter((s) => s.categoryId === categoryId).reduce((sum, s) => sum + s.totalQuestions, 0);

  // The home page shows the 4 categories with the biggest MCQ banks (ties keep their usual order).
  const displayedCategories = categoryTree
    .map((cat, idx) => ({ cat, idx, count: mcqCountForCategory(cat.id) }))
    .sort((a, b) => b.count - a.count || a.idx - b.idx)
    .slice(0, 4)
    .map((x) => x.cat);
  const hasMoreCategories = categoryTree.length > 4;

  return (
    <section id="categories" className="scroll-mt-20 py-16 px-4 bg-gray-50 dark:bg-[#0f172a]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">Quiz Topics</span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">Explore by Category</h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto">Browse quizzes organized by subject — new categories added regularly by our admins</p>
        </Reveal>

        {displayedCategories.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400">No categories available yet.</p>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {displayedCategories.map((cat, i) => {
                const Icon = categoryIcons[i % categoryIcons.length];
                const color = categoryColors[i % categoryColors.length];
                const count = mcqCountForCategory(cat.id);
                return (
                  <Link prefetch={false}
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="group cursor-pointer p-5 bg-white dark:bg-[#1e293b] rounded-xl shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700 transition-all hover:-translate-y-1 block"
                  >
                    <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-[#1e3a5f] dark:text-white mb-1">{cat.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{cat.description || `Quizzes on ${cat.name}`}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] px-2 py-0.5 rounded-full font-medium">{count.toLocaleString()} MCQs</span>
                      <ChevronRight className="w-4 h-4 text-[#7c3aed]" />
                    </div>
                  </Link>
                );
              })}
            </div>
            {hasMoreCategories && (
              <div className="text-center mt-8">
                <Link prefetch={false} href="/categories" className="inline-block px-6 py-3 border-2 border-[#7c3aed] text-[#7c3aed] rounded-lg hover:bg-[#7c3aed] hover:text-white transition font-medium">
                  View All {categoryTree.length} Categories →
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}