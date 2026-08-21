import { FileCheck2, Keyboard, ArrowUpRight } from 'lucide-react';
import { playfair } from '../../lib/fonts';
import Reveal from './Reveal';

// External products by the same team — separate apps (separate deploys),
// so these are plain <a target="_blank"> links, not internal Next.js
// routing. rel="noopener noreferrer" is required whenever target="_blank"
// is paired with an external origin, to stop the opened tab from getting a
// window.opener reference back into this page.
//
// Domain is genuinely "resumeginiues" (not the more obvious "resumegenius")
// — matches the live app and the same constant already used in the
// student portal's dashboard banner (DashboardHome.tsx), kept in sync here.
const products = [
  {
    name: 'ResumeGenius',
    tagline: 'AI-Powered, ATS-Friendly Resume Maker',
    desc: 'Build a professional, ATS-optimized resume in minutes with AI guidance — free to use.',
    href: 'https://resumeginiues.netlify.app/',
    domain: 'resumeginiues.netlify.app',
    icon: FileCheck2,
    accent: 'from-blue-500 to-cyan-500',
    iconCls: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10',
    glow: 'group-hover:shadow-blue-900/10',
  },
  {
    name: 'TypeGenius',
    tagline: 'Typing Test & Typing Games',
    desc: 'Sharpen your typing speed and accuracy with fun, competitive typing tests and games.',
    href: 'https://typegenius.netlify.app',
    domain: 'typegenius.netlify.app',
    icon: Keyboard,
    accent: 'from-emerald-500 to-teal-500',
    iconCls: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10',
    glow: 'group-hover:shadow-emerald-900/10',
  },
];

export default function OurProducts() {
  return (
    <section id="our-products" className="py-16 px-4 bg-gray-50 dark:bg-[#0f172a] overflow-hidden">
      <div className="max-w-5xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">Our Products</span>
          <h2 className={`${playfair.className} text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3`}>More free tools, built by the same team</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">TestGenius is part of a growing family of free tools for students and job seekers in Pakistan.</p>
        </Reveal>
        <div className="grid sm:grid-cols-2 gap-6">
          {products.map((p, i) => (
            <Reveal key={p.name} delay={i * 100}>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`group relative block p-6 bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:border-transparent hover:shadow-2xl ${p.glow} transition-all duration-300 hover:-translate-y-1.5`}
              >
                {/* Gradient top accent bar — hidden until hover, slides in from the left */}
                <div className={`absolute top-0 left-0 h-1 w-full bg-gradient-to-r ${p.accent} scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300`} />
                {/* Soft glow blob that only appears on hover, matching each product's own accent color */}
                <div className={`absolute -right-10 -top-10 w-32 h-32 bg-gradient-to-br ${p.accent} opacity-0 group-hover:opacity-10 rounded-full blur-2xl transition-opacity duration-300 pointer-events-none`} />

                <div className="relative flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${p.iconCls} group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                    <p.icon className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400">Free tool</span>
                </div>

                <h3 className="relative font-bold text-lg text-[#1e3a5f] dark:text-white mb-1">{p.name}</h3>
                <p className={`relative text-sm font-medium mb-2 bg-gradient-to-r ${p.accent} bg-clip-text text-transparent`}>{p.tagline}</p>
                <p className="relative text-sm text-gray-600 dark:text-gray-400 mb-5">{p.desc}</p>

                <div className="relative flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-xs text-gray-400 dark:text-gray-500">{p.domain}</span>
                  <span className="flex items-center gap-1 text-sm font-semibold text-[#1e3a5f] dark:text-white group-hover:text-[#7c3aed] transition-colors">
                    Visit
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
