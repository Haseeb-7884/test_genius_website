'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';
import { BookOpen, FileText, Briefcase, Boxes, Info, Mail } from 'lucide-react';

// A visitor landing on the homepage has no map of what's actually on this
// site until they scroll through every section — this is that map, right
// under the hero, before they've had to scroll at all. Mixes real page
// links (Categories/Blog/Jobs — these are full pages, not homepage
// sections) with same-page smooth-scroll for things that only live on the
// homepage (Our Products, About, Contact). Same Lenis scrollTo pattern as
// Navbar/Footer, so it doesn't fight the rest of the page's smooth scroll.
const navItems = [
  { label: 'Practice MCQs', icon: BookOpen, href: '/categories' },
  { label: 'Blog', icon: FileText, href: '/blog' },
  { label: 'Jobs', icon: Briefcase, href: '/jobs' },
  { label: 'Our Products', icon: Boxes, scrollId: 'our-products' },
  { label: 'About', icon: Info, scrollId: 'about' },
  { label: 'Contact', icon: Mail, scrollId: 'contact' },
];

export default function QuickNav() {
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();

  const scrollTo = (id: string) => {
    const jump = () => {
      if (lenis) lenis.scrollTo(`#${id}`, { offset: -80 });
      else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };
    if (pathname !== '/') {
      router.push('/');
      setTimeout(jump, 300);
      return;
    }
    jump();
  };

  return (
    <div className="px-4 -mt-2 mb-2 relative z-10">
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-2.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const cls =
            'group flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-300 hover:border-purple-300 dark:hover:border-purple-600 hover:text-[#7c3aed] hover:shadow-md hover:shadow-purple-900/5 hover:-translate-y-0.5 transition-all';
          return item.href ? (
            <Link key={item.label} href={item.href} className={cls}>
              <Icon className="w-3.5 h-3.5 text-[#7c3aed] group-hover:scale-110 transition-transform" />
              {item.label}
            </Link>
          ) : (
            <button key={item.label} onClick={() => scrollTo(item.scrollId!)} className={cls}>
              <Icon className="w-3.5 h-3.5 text-[#7c3aed] group-hover:scale-110 transition-transform" />
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
