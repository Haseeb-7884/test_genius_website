import Link from 'next/link';

interface Props {
  basePath: '/jobs' | '/blog';
  categories: { id: string; name: string; slug: string }[];
  active: string;
  search?: string;
  sort?: string;
}

// Category filter for jobs / articles: plain links (crawlable, shareable URLs).
export default function CategoryChips({ basePath, categories, active, search, sort }: Props) {
  if (categories.length === 0) return null;
  const href = (slug: string) => {
    const p = new URLSearchParams();
    if (slug) p.set('category', slug);
    if (search) p.set('search', search);
    if (sort) p.set('sort', sort);
    const q = p.toString();
    return q ? `${basePath}?${q}` : basePath;
  };
  const chip = (on: boolean) =>
    `px-3.5 py-1.5 rounded-full text-xs font-semibold border transition whitespace-nowrap ${on
      ? 'bg-[#7c3aed] border-[#7c3aed] text-white'
      : 'bg-white dark:bg-[#1e293b] border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-[#7c3aed] hover:text-[#7c3aed]'}`;
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 mb-6 -mt-2" aria-label="Categories">
      <Link prefetch={false} href={href('')} className={chip(!active)}>All</Link>
      {categories.map((c) => (
        <Link prefetch={false} key={c.id} href={href(c.slug)} className={chip(active === c.slug)}>{c.name}</Link>
      ))}
    </div>
  );
}
