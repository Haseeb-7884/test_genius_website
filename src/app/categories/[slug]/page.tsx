import { levelsClause, isTemplateMeta, clipMeta, stripIntroDate } from '../../../lib/mcqText';
import { mcqName } from '../../../lib/mcqName';
import type { Metadata } from 'next';
import { filteredRobots } from '../../../lib/filterRobots';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { fetchCategoryDetailData, fetchCategoryMeta, fetchSlugRedirect, fetchFooterLatest } from '../../../lib/data';
import SearchSortBar from '../../../components/shared/SearchSortBar';
import { shareMetadata } from '../../../lib/shareImage';
import ShareButtons from '../../../components/shared/ShareButtons';
import Pagination from '../../../components/shared/Pagination';
import SubcategoriesGridTable from '../../../components/categories/SubcategoriesGridTable';
import ExpandableDescription from '../../../components/shared/ExpandableDescription';
import { SubjectViewProvider, SubjectViewToggle } from '../../../components/categories/SubjectView';
import CategorySidebar from '../../../components/categories/CategorySidebar';
import { FaqSection } from '../../../components/shared/AnswerBlocks';
import { faqLd } from '../../../lib/structuredData';

// Re-generate at most every 5 minutes so MCQ counts and FAQ text never go stale.
export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ search?: string; sort?: string; page?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const filtered = filteredRobots(await searchParams);
  const { category, subcategories } = await fetchCategoryDetailData(slug);
  if (!category) return { title: 'Category Not Found' };

  const total = subcategories.reduce((sum, s) => sum + s.stats.total, 0);
  const topNames = [...subcategories].sort((a, b) => b.stats.total - a.stats.total).slice(0, 4).map((s) => s.name);
  // A hand-written description wins when it's a real sentence; otherwise build
  // a specific one (counts + subject names) — generic one-liners rank and
  // click worse than descriptions that say what's actually on the page.
  const generated =
    `Practice ${total > 0 ? `${total.toLocaleString()}+ ` : ''}${mcqName(category.name)} MCQs with instant answers` +
    (topNames.length ? ` — ${topNames.join(', ')} and more` : '') + '. Free, no signup needed.';
  const meta = await fetchCategoryMeta(slug);
  // A template one-liner saved in the portal is ignored in favour of the specific text above.
  const saved = meta.meta_description && !isTemplateMeta(meta.meta_description, category.name) ? meta.meta_description : null;
  // Next best is the category's own written introduction, which is unique to it.
  const intro = category.description && category.description.replace(/<[^>]+>/g, ' ').trim().length >= 70 ? category.description.replace(/<[^>]+>/g, ' ') : null;
  const description = clipMeta(saved || intro || generated);
  const title = meta.meta_title ? { absolute: meta.meta_title } : `${mcqName(category.name)} MCQs with Answers — Free Practice`;

  return {
    title,
    description,
    alternates: { canonical: `/categories/${category.slug}` },
    ...(filtered ? { robots: filtered } : {}),
    // og:image falls back to the branded site image so every share has a preview.
    ...shareMetadata({ title: meta.meta_title || `${mcqName(category.name)} MCQs with Answers | TestGenius`, description, path: `/categories/${category.slug}` }),
  };
}

const sortOptions = [
  { value: 'name', label: 'Name A–Z' },
  { value: 'mcqs', label: 'Most MCQs' },
];

export default async function CategoryDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const search = (sp.search || '').toLowerCase().trim();
  const sort = sp.sort || 'name';

  const { category, subcategories } = await fetchCategoryDetailData(slug);
  if (!category) {
    // A removed/merged category: send visitors and Google to the kept page (301).
    const target = await fetchSlugRedirect(slug);
    if (target) permanentRedirect(target);
    notFound();
  }

  const totalMCQs = subcategories.reduce((sum, s) => sum + s.stats.total, 0);
  const catEasy = subcategories.reduce((sum, s) => sum + s.stats.easy, 0);
  const catMedium = subcategories.reduce((sum, s) => sum + s.stats.medium, 0);
  const catHard = subcategories.reduce((sum, s) => sum + s.stats.hard, 0);

  // Empty subjects are hidden from the public list until they have MCQs.
  const visibleSubs = subcategories.filter((s) => s.stats.total > 0);
  let filtered = search
    ? visibleSubs.filter((s) => s.name.toLowerCase().includes(search) || s.description?.toLowerCase().includes(search))
    : visibleSubs;

  filtered = [...filtered].sort((a, b) =>
    sort === 'mcqs' ? b.stats.total - a.stats.total : a.name.localeCompare(b.name)
  );

  // Pagination (24 subjects per page, crawlable ?page=N links).
  const PAGE_SIZE = 24;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const requestedPage = Math.max(0, (parseInt(sp.page || '1', 10) || 1) - 1); // URL is 1-based
  if (sp.page !== undefined && !(parseInt(sp.page, 10) >= 1)) notFound();
  // A page number past the end is a real 404 (never a copy of the last page).
  if (requestedPage > totalPages - 1) notFound();
  const safePage = requestedPage;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Categories', item: 'https://testgenius.pk/categories' },
        { '@type': 'ListItem', position: 2, name: category.name, item: `https://testgenius.pk/categories/${category.slug}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${mcqName(category.name)} MCQs`,
      url: `https://testgenius.pk/categories/${category.slug}`,
      inLanguage: 'en',
      isPartOf: { '@type': 'WebSite', name: 'TestGenius', url: 'https://testgenius.pk' },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: visibleSubs.length,
        itemListElement: visibleSubs.slice(0, 50).map((s, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: s.name,
          url: `https://testgenius.pk/subject/${s.slug}`,
        })),
      },
    },
  ];

  const { jobs: latestJobs } = await fetchFooterLatest();

  const topSubjects = [...visibleSubs].sort((a, b) => b.stats.total - a.stats.total).slice(0, 5);

  // Real FAQs for this category, built from its live counts and subject
  // list — the visible FaqSection and the FAQPage JSON-LD below always say
  // the same thing, and both disappear while a subject search is active
  // (same rule as the About section).
  const categoryFaqs = visibleSubs.length > 0 ? [
    {
      question: `How many ${mcqName(category.name)} MCQs are on TestGenius?`,
      answer: `TestGenius has ${totalMCQs.toLocaleString()} ${mcqName(category.name)} MCQs across ${visibleSubs.length} subject${visibleSubs.length === 1 ? '' : 's'}${topSubjects.length ? `, including ${topSubjects.map((s) => s.name).join(', ')}` : ''}. All of them are free to practise.`,
    },
    {
      question: `Is ${category.name} MCQ practice free on TestGenius?`,
      answer: `Yes — every ${category.name} subject on TestGenius is free to practise, and no signup or payment is needed.`,
    },
    {
      question: `Which ${category.name} subject should I start with?`,
      answer: topSubjects.length
        ? `Start with the subject you find hardest, or with one of the most practised ${category.name} subjects: ${topSubjects.map((s) => s.name).join(', ')}. Each subject page shows a sample of its questions with answers before you start.`
        : `Pick any ${category.name} subject from the list above — each subject page shows a sample of its questions with answers before you start.`,
    },
    {
      question: `Are the correct answers shown?`,
      answer: `Yes. Subject pages show sample questions with their correct answers, and in a practice session every answer is checked instantly as you attempt it. Where a question has an explanation, it is shown with the answer.`,
    },
    {
      question: `How should I prepare for ${category.name} tests?`,
      answer: `Practise one subject at a time in short daily batches, review every wrong answer, and repeat weak subjects until your scores improve. When you are ready, take a timed quiz to practise under exam pressure.`,
    },
  ] : [];
  const categoryFaqLd = faqLd(categoryFaqs);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {!search && categoryFaqLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryFaqLd) }} />
      )}

      <div className="relative bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-14 px-4 overflow-hidden border-b border-gray-100 dark:border-gray-800">
        <div className="absolute top-0 right-10 w-64 h-64 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-blob-1 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative">
          <Link prefetch={false} href="/categories" className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-[#7c3aed] text-sm mb-4 transition">
            <ArrowLeft className="w-3.5 h-3.5" /> All Categories
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">{category.name}</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Last updated: {new Date(category.updated_at || category.created_at || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' })}</p>
          <ExpandableDescription title={category.name} className="text-gray-600 dark:text-gray-400" text={stripIntroDate(category.description) || `${visibleSubs.length} subjects, ${totalMCQs.toLocaleString()} MCQs`} />
          <div className="mt-5"><ShareButtons url={`https://testgenius.pk/categories/${category.slug}`} title={`${mcqName(category.name)} MCQs with Answers — TestGenius`} /></div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Laptop: content about 70% on the left, summary column about 30% on the right.
            Phones and tablets: one column, the summary sits below the content. */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] gap-8 items-start">
        <div className="min-w-0">
        <SubjectViewProvider>
        <SearchSortBar sortOptions={sortOptions} searchPlaceholder="Search subjects…" trailing={<SubjectViewToggle />} />

        {filtered.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-16">
            {search ? `No subjects match "${search}".` : 'No subjects available in this category yet.'}
          </p>
        ) : (
          <>
            <SubcategoriesGridTable rows={filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE)} />
            <Pagination basePath={`/categories/${slug}`} page={safePage} totalPages={totalPages} params={{ search: sp.search, sort: sp.sort }} />
          </>
        )}
        </SubjectViewProvider>

        {/* Real, crawlable text for this category (search engines rank pages
            on words, not just cards): what's here, how big it is, and links
            straight into the biggest subjects. Auto-built from live counts so
            it is unique per category and never goes stale. */}
        {!search && visibleSubs.length > 0 && (
          <section className="mt-12 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#1e3a5f] dark:text-white mb-3">About {mcqName(category.name)} MCQs</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-3">
              This section of TestGenius has {totalMCQs.toLocaleString()} {category.name} multiple-choice questions
              across {visibleSubs.length} subject{visibleSubs.length === 1 ? '' : 's'}, with {levelsClause(catEasy, catMedium, catHard)}. Pick a subject, attempt a batch of questions, and see the correct answer straight away —
              no account or signup needed.
            </p>
            {topSubjects.length > 0 && (
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Popular in {category.name}:{' '}
                {topSubjects.map((s, i) => (
                  <span key={s.slug}>
                    <Link prefetch={false} href={`/subject/${s.slug}`} className="text-[#7c3aed] hover:underline">{mcqName(s.name)} MCQs</Link>
                    {i < topSubjects.length - 1 ? ', ' : '.'}
                  </span>
                ))}
              </p>
            )}
          </section>
        )}

        {!search && categoryFaqs.length > 0 && (
          <div>
            <FaqSection faqs={categoryFaqs} />
          </div>
        )}
        </div>
        <CategorySidebar totalMCQs={totalMCQs} subjectCount={visibleSubs.length} easy={catEasy} medium={catMedium} hard={catHard} jobs={latestJobs} />
        </div>
      </div>
    </>
  );
}