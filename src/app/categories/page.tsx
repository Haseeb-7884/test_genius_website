import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Brain, BookOpen, BarChart2, Zap, Trophy, Award, Clock, Users, Layers } from 'lucide-react';
import { fetchAllCategoriesData } from '../../lib/data';

export const metadata: Metadata = {
  title: 'Browse All Categories',
  description: 'Explore every quiz category on TestGenius — organized by subject, with thousands of MCQs to practice across every topic.',
  alternates: { canonical: '/categories' },
  openGraph: { title: 'Browse All Categories | TestGenius', url: '/categories', type: 'website' },
};

const categoryColors = [
  'from-blue-500 to-blue-700', 'from-green-500 to-green-700', 'from-purple-500 to-purple-700',
  'from-orange-500 to-orange-700', 'from-red-500 to-red-700', 'from-indigo-500 to-indigo-700',
  'from-pink-500 to-pink-700', 'from-teal-500 to-teal-700',
];
const categoryIcons = [Brain, BookOpen, BarChart2, Zap, Trophy, Award, Clock, Users];

export default async function CategoriesPage() {
  const { categoryTree, poolStats } = await fetchAllCategoriesData();
  const totalMCQs = poolStats.reduce((s, c) => s + c.totalQuestions, 0);

  const mcqCountForCategory = (categoryId: string) =>
    poolStats.filter((s) => s.categoryId === categoryId).reduce((sum, s) => sum + s.totalQuestions, 0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'TestGenius Categories',
    description: 'All quiz categories available on TestGenius.',
    url: 'https://testgenius.netlify.app/categories',
    hasPart: categoryTree.map((cat) => ({
      '@type': 'Thing',
      name: cat.name,
      url: `https://testgenius.netlify.app/categories/${cat.id}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="relative bg-gradient-to-br from-[#1e3a5f] via-[#1e3a5f] to-[#5b21b6] py-16 px-4 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-blob-1 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl animate-blob-2 pointer-events-none" />
        <div className="max-w-6xl mx-auto relative text-center">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white/10 backdrop-blur-sm text-purple-200 rounded-full text-sm font-medium mb-4">
            <Layers className="w-3.5 h-3.5" /> All Topics
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Browse All Categories</h1>
          <p className="text-purple-100">{categoryTree.length} categories, {totalMCQs.toLocaleString()} MCQs and counting</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {categoryTree.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-16">No categories available yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {categoryTree.map((cat, i) => {
              const Icon = categoryIcons[i % categoryIcons.length];
              const color = categoryColors[i % categoryColors.length];
              const count = mcqCountForCategory(cat.id);
              return (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.id}`}
                  className="animate-fade-up group cursor-pointer p-5 bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm hover:shadow-xl hover:shadow-purple-900/5 border border-gray-100 dark:border-gray-700 transition-all hover:-translate-y-1.5 block"
                  style={{ animationDelay: `${(i % 8) * 60}ms` }}
                >
                  <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="font-semibold text-[#1e3a5f] dark:text-white mb-1">{cat.name}</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{cat.description || `Quizzes on ${cat.name}`}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] px-2 py-0.5 rounded-full font-medium">{count.toLocaleString()} MCQs</span>
                    <ChevronRight className="w-4 h-4 text-[#7c3aed] group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}