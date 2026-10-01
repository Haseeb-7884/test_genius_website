import { FileCheck2, Keyboard, ArrowUpRight } from 'lucide-react';

// Replaces the old "Try it now — free, no signup" guest-practice card in
// this slot on the subject page. That option now lives up in the hero as a
// "Start Free Practice" button (next to the two sign-in buttons), so a
// mobile visitor sees all three above the fold instead of having to scroll
// down to find it. This slot instead cross-promotes the other two products
// in the same family (same two links as the footer's "Our Products" list).
const PRODUCTS = [
  {
    name: 'ResumeGenius',
    description: 'Build a professional, ATS-friendly resume in minutes.',
    url: 'https://resumeginiues.netlify.app/',
    icon: FileCheck2,
  },
  {
    name: 'TypeGenius',
    description: 'Sharpen your typing speed and accuracy with guided practice.',
    url: 'https://typegenius.app/',
    icon: Keyboard,
  },
];

export default function OurProductsSection() {
  return (
    <section>
      <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-4">More from TestGenius</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {PRODUCTS.map((p) => (
          <a
            key={p.name}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 p-5 hover:shadow-lg hover:shadow-purple-900/5 transition-all hover:-translate-y-1 flex items-start gap-4"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#1e3a5f] flex items-center justify-center flex-shrink-0">
              <p.icon className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[#1e3a5f] dark:text-white group-hover:text-[#7c3aed] transition">{p.name}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#7c3aed] transition flex-shrink-0" />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{p.description}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
