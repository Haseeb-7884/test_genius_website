'use client';

import { useState } from 'react';
import { ChevronRight, LayoutGrid, List, BookOpen } from 'lucide-react';
import { SubcategoryWithStats } from '../../types';

export default function SubcategoriesGridTable({ rows }: { rows: SubcategoryWithStats[] }) {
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {rows.map((sub, i) => (
            <a
              key={sub.id}
              href={`/subject/${sub.slug}`}
              className="animate-fade-up group cursor-pointer p-5 bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm hover:shadow-xl hover:shadow-purple-900/5 border border-gray-100 dark:border-gray-700 transition-all hover:-translate-y-1.5 block"
              style={{ animationDelay: `${(i % 9) * 60}ms` }}
            >
              <h2 className="font-semibold text-[#1e3a5f] dark:text-white mb-2">{sub.name}</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{sub.description || `Practice ${sub.name} MCQs`}</p>
              <div className="flex items-center gap-2 flex-wrap mb-3">
                {sub.stats.easy > 0 && <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">{sub.stats.easy} Easy</span>}
                {sub.stats.medium > 0 && <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">{sub.stats.medium} Medium</span>}
                {sub.stats.hard > 0 && <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400">{sub.stats.hard} Hard</span>}
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> {sub.stats.total.toLocaleString()} MCQs</span>
                <ChevronRight className="w-4 h-4 text-[#7c3aed] group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700 text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                <th className="px-5 py-3 font-medium">Subject</th>
                <th className="px-5 py-3 font-medium">Description</th>
                <th className="px-5 py-3 font-medium text-center">Easy</th>
                <th className="px-5 py-3 font-medium text-center">Medium</th>
                <th className="px-5 py-3 font-medium text-center">Hard</th>
                <th className="px-5 py-3 font-medium text-center">Total</th>
                <th className="px-5 py-3 font-medium text-right"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((sub) => (
                <tr key={sub.id} className="border-b border-gray-50 dark:border-white/5 last:border-b-0 hover:bg-gray-50 dark:hover:bg-white/[0.03] transition">
                  <td className="px-5 py-3.5">
                    <a href={`/subject/${sub.slug}`} className="font-medium text-[#1e3a5f] dark:text-white hover:text-[#7c3aed] transition">{sub.name}</a>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400 max-w-xs truncate">{sub.description || '—'}</td>
                  <td className="px-5 py-3.5 text-center text-emerald-600 dark:text-emerald-400">{sub.stats.easy}</td>
                  <td className="px-5 py-3.5 text-center text-amber-600 dark:text-amber-400">{sub.stats.medium}</td>
                  <td className="px-5 py-3.5 text-center text-red-600 dark:text-red-400">{sub.stats.hard}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span className="text-xs bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] px-2 py-0.5 rounded-full font-medium">{sub.stats.total}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <a href={`/subject/${sub.slug}`} className="text-[#7c3aed] hover:underline text-xs font-medium">View →</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}