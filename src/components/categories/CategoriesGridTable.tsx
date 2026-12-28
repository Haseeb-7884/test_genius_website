'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, LayoutGrid, List, Layers3 } from 'lucide-react';
import { getCategoryIcon } from '../../lib/icons';
import { CategoryWithChildren } from '../../types';

interface CategoryRow {
  cat: CategoryWithChildren;
  subjectCount: number;
  count: number;
  color: string;
}

export default function CategoriesGridTable({ rows }: { rows: CategoryRow[] }) {
  const [view, setView] = useState<'cards' | 'table'>('cards');

  return (
    <div>
      <div className="flex justify-end mb-5">
        <div className="inline-flex bg-gray-100 dark:bg-white/10 rounded-xl p-1">
          <button
            onClick={() => setView('cards')}
            aria-label="Card view"
            className={`p-2 rounded-lg transition ${view === 'cards' ? 'bg-white dark:bg-[#1e293b] shadow-sm text-[#7c3aed]' : 'text-gray-500 dark:text-gray-400'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('table')}
            aria-label="Table view"
            className={`p-2 rounded-lg transition ${view === 'table' ? 'bg-white dark:bg-[#1e293b] shadow-sm text-[#7c3aed]' : 'text-gray-500 dark:text-gray-400'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {view === 'cards' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {rows.map(({ cat, count, color, subjectCount }, i) => {
            const Icon = getCategoryIcon(cat.name);
            const subCount = subjectCount;
            return (
              <Link prefetch={false}
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="animate-fade-up group cursor-pointer p-5 bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm hover:shadow-xl hover:shadow-purple-900/5 border border-gray-100 dark:border-gray-700 transition-all hover:-translate-y-1.5 block"
                style={{ animationDelay: `${(i % 8) * 60}ms` }}
              >
                <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h2 className="font-semibold text-[#1e3a5f] dark:text-white mb-1">{cat.name}</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{cat.description || `Quizzes on ${cat.name}`}</p>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] px-2 py-0.5 rounded-full font-medium">{count.toLocaleString()} MCQs</span>
                    {subCount > 0 && (
                      <span className="flex items-center gap-1 text-xs bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full font-medium">
                        <Layers3 className="w-3 h-3" /> {subCount}
                      </span>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7c3aed] group-hover:translate-x-1 transition-transform flex-shrink-0" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700 text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Description</th>
                <th className="px-5 py-3 font-medium text-center">Subjects</th>
                <th className="px-5 py-3 font-medium text-center">MCQs</th>
                <th className="px-5 py-3 font-medium text-right"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ cat, count, color, subjectCount }) => {
                const Icon = getCategoryIcon(cat.name);
                return (
                  <tr key={cat.id} className="border-b border-gray-50 dark:border-white/5 last:border-b-0 hover:bg-gray-50 dark:hover:bg-white/[0.03] transition">
                    <td className="px-5 py-3.5">
                      <Link prefetch={false} href={`/categories/${cat.slug}`} className="flex items-center gap-3 group">
                        <div className={`w-8 h-8 flex-shrink-0 bg-gradient-to-br ${color} rounded-lg flex items-center justify-center`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-medium text-[#1e3a5f] dark:text-white group-hover:text-[#7c3aed] transition">{cat.name}</span>
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400 max-w-xs truncate">{cat.description || ' - '}</td>
                    <td className="px-5 py-3.5 text-center text-gray-600 dark:text-gray-300">{subjectCount}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="text-xs bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] px-2 py-0.5 rounded-full font-medium">{count.toLocaleString()}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link prefetch={false} href={`/categories/${cat.slug}`} className="text-[#7c3aed] hover:underline text-xs font-medium">View →</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}