import { FileCheck2, Keyboard, ArrowUpRight } from 'lucide-react';
import { playfair } from '../../lib/fonts';
import Reveal from './Reveal';

// External products by the same team — separate apps (separate deploys),
// so these are plain <a target="_blank"> links, not internal Next.js
// routing. rel="noopener noreferrer" is required whenever target="_blank"
// is paired with an external origin, to stop the opened tab from getting a
// window.opener reference back into this page.
const products = [
  {
    name: 'ResumeGenius',
    tagline: 'AI-Powered, ATS-Friendly Resume Maker',
    desc: 'Build a professional, ATS-optimized resume in minutes with AI guidance — free to use.',
    href: 'https://resumegenius.netlify.app',
    icon: FileCheck2,
    iconCls: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10',
  },
  {
    name: 'TypeGenius',
    tagline: 'Typing Test & Typing Games',
    desc: 'Sharpen your typing speed and accuracy with fun, competitive typing tests and games.',
    href: 'https://typegenius.netlify.app',
    icon: Keyboard,
    iconCls: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10',
  },
];

export default function OurProducts() {
  return (
    <section className="py-16 px-4 bg-gray-50 dark:bg-[#0f172a]">
      <div className="max-w-5xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">Our Products</span>
          <h2 className={`${playfair.className} text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3`}>More free tools, built by the same team</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">TestGenius is part of a growing family of free tools for students and job seekers in Pakistan.</p>
        </Reveal>
        <div className="grid sm:grid-cols-2 gap-6">
          {products.map((p) => (
            <a
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-6 bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 hover:border-purple-200 dark:hover:border-purple-700 hover:shadow-xl hover:shadow-purple-900/5 transition-all hover:-translate-y-1 block"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${p.iconCls}`}>
                  <p.icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-5 h-5 text-gray-300 dark:text-gray-600 group-hover:text-[#7c3aed] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <h3 className="font-bold text-lg text-[#1e3a5f] dark:text-white mb-1">{p.name}</h3>
              <p className="text-sm font-medium text-[#7c3aed] mb-2">{p.tagline}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{p.desc}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
