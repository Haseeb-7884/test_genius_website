'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { LayoutGrid, List } from 'lucide-react';

type View = 'cards' | 'table';
const Ctx = createContext<{ view: View; setView: (v: View) => void }>({ view: 'cards', setView: () => {} });

// Shares the "cards or table" choice between the toggle (inside the search bar) and the subject list below it.
export function SubjectViewProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>('cards');
  return <Ctx.Provider value={{ view, setView }}>{children}</Ctx.Provider>;
}

export const useSubjectView = () => useContext(Ctx);

// Laptop and large screens only: phones always show cards, so there is nothing to switch there.
export function SubjectViewToggle() {
  const { view, setView } = useSubjectView();
  const on = 'bg-white dark:bg-[#1e293b] shadow-sm text-[#7c3aed]';
  const off = 'text-gray-500 dark:text-gray-400';
  return (
    <div className="hidden md:inline-flex bg-gray-100 dark:bg-white/10 rounded-xl p-1 flex-shrink-0">
      <button type="button" onClick={() => setView('cards')} aria-label="Card view" aria-pressed={view === 'cards'} className={`p-2 rounded-lg transition ${view === 'cards' ? on : off}`}>
        <LayoutGrid className="w-4 h-4" />
      </button>
      <button type="button" onClick={() => setView('table')} aria-label="Table view" aria-pressed={view === 'table'} className={`p-2 rounded-lg transition ${view === 'table' ? on : off}`}>
        <List className="w-4 h-4" />
      </button>
    </div>
  );
}
