import ShareButtons from '../../../components/shared/ShareButtons';
import { mcqName } from '../../../lib/mcqName';
import ExpandableDescription from '../../../components/shared/ExpandableDescription';
import { sanitizeHtml } from '../../../lib/sanitizeHtml';
import { shareMetadata } from '../../../lib/shareImage';
import { mixPhrase, levelsClause, countsList, subjectGuide, isTemplateMeta, topicsFromIntro, topicsFromMeta, subjectMeta, clipMeta, stripIntroDate } from '../../../lib/mcqText';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Award, Brain, Briefcase, FileText, MapPin, Calendar, Infinity as InfinityIcon } from 'lucide-react';
import { permanentRedirect } from 'next/navigation';
import { fetchSlugRedirect, fetchCategoryMeta, fetchSubjectDetailData, getServerUser, fetchGuestPracticeLimit, fetchSubjectMcqPreview } from '../../../lib/data';
import PortalLink from '../../../components/layout/PortalLink';
import { PORTAL_LINKS_ENABLED } from '../../../lib/siteConfig';
import SubjectSidebar from '../../../components/subject/SubjectSidebar';
import SubjectMcqPreview from '../../../components/subject/SubjectMcqPreview';
import { FaqSection } from '../../../components/shared/AnswerBlocks';
import { faqLd, quizLd } from '../../../lib/structuredData';
import type { QuestionListItem } from '../../../types';

// Re-generate at most every 10 minutes so new MCQ counts, titles and related
// content show up without a redeploy (previously cached until the next deploy).
export const revalidate = 120;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { subject, stats, parentCategoryName } = await fetchSubjectDetailData(slug);
  if (!subject) return { title: 'Subject Not Found' };
  const meta = await fetchCategoryMeta(slug);

  // Specific beats generic: real question counts in the snippet. A written
  // description is used when it's a proper sentence (70+ chars).
  // Built from this subject's own data (name, category, real topics, counts), so no two pages share a pattern.
  const name = mcqName(subject.name);
  const topics = topicsFromIntro(subject.description) || topicsFromMeta(meta.meta_description);
  const generated = stats.total > 0
    ? subjectMeta({ name, slug: subject.slug, parent: parentCategoryName ? mcqName(parentCategoryName) : null, total: stats.total, easy: stats.easy, medium: stats.medium, hard: stats.hard, topics })
    : `Practice ${name} MCQs and read expert articles on TestGenius.`;
  // A template one-liner saved in the portal is ignored in favour of the specific text above.
  const saved = meta.meta_description && !isTemplateMeta(meta.meta_description, subject.name) ? meta.meta_description : null;
  const description = clipMeta(saved || generated);

  return {
    title: meta.meta_title ? { absolute: meta.meta_title } : `${mcqName(subject.name)} MCQs with Answers - Free Practice Online`,
    description,
    alternates: { canonical: `/subject/${subject.slug}` },
    ...shareMetadata({ title: meta.meta_title || `${mcqName(subject.name)} MCQs with Answers | TestGenius`, description, path: `/subject/${subject.slug}` }),
    // Subjects with no questions are thin pages — keep them out of the index
    // until they have content (they still render normally for visitors).
    ...(stats.total === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function SubjectPage({ params }: Props) {
  const { slug } = await params;
  const [{ subject, parentCategoryName, parentCategorySlug, stats, relatedBlogs, relatedJobs }, user, guestLimit] = await Promise.all([
    fetchSubjectDetailData(slug),
    // Reading the login cookie makes a page render on every request (slow first byte, no cache). It is only
    // needed when portal links are switched on, so it is skipped otherwise and the page is served from cache.
    PORTAL_LINKS_ENABLED ? getServerUser() : Promise.resolve(null),
    fetchGuestPracticeLimit(),
  ]);

  if (!subject) {
    // A merged/renamed subject: send visitors and Google to the kept page (301).
    const target = await fetchSlugRedirect(slug);
    if (target) permanentRedirect(target);
    notFound();
  }

  const isLoggedIn = !!user;

  // Crawlable sample of this subject's own MCQs (with answers) for the
  // server-rendered preview below — see fetchSubjectMcqPreview in lib/data.
  const mcqPreview = stats.total > 0 ? await fetchSubjectMcqPreview(subject.id) : [];

  // The side block shows THIS subject's own questions (the last few of the sample, so they differ
  // from the first ones listed in the main column). Never another subject's.
  const ownQuestions: QuestionListItem[] = mcqPreview.slice(-3).map((q) => ({
    id: q.id, question_text: q.question_text, difficulty: q.difficulty,
    subcategory_id: subject.id, subcategoryName: subject.name, subcategorySlug: subject.slug,
    categoryId: subject.parent_id || subject.id, categoryName: parentCategoryName || subject.name, created_at: '',
  }));

  // Real FAQs for this subject, built from its live data — the visible
  // FaqSection and the FAQPage JSON-LD below always say the same thing.
  const guide = subjectGuide({ name: subject.name, parent: parentCategoryName, total: stats.total, easy: stats.easy, medium: stats.medium, hard: stats.hard, sampleQuestions: mcqPreview.map((q) => q.question_text) });
  // Only questions whose answer is specific to THIS subject (its own numbers, jobs and articles). Generic questions
  // that read the same on every subject page ("is it free", "how to prepare", "certificate") are left out on purpose.
  const subjectFaqs = stats.total > 0 ? [
    {
      question: `How many ${mcqName(subject.name)} MCQs are there on TestGenius?`,
      answer: `There are ${stats.total.toLocaleString()} ${mcqName(subject.name)} MCQs on TestGenius${countsList(stats.easy, stats.medium, stats.hard) ? ` (${countsList(stats.easy, stats.medium, stats.hard)})` : ''}${parentCategoryName ? `, as part of ${parentCategoryName}` : ''}. They are free to practise.`,
    },
    {
      question: `What kind of questions are in ${subject.name}?`,
      answer: guide.intro,
    },
    ...(stats.easy + stats.medium + stats.hard > 0 ? [{
      question: `How difficult are the ${mcqName(subject.name)} MCQs?`,
      answer: `The ${subject.name} bank is split by level - ${countsList(stats.easy, stats.medium, stats.hard)}. Start with the easy ones, then move to medium and hard as your scores improve.`,
    }] : []),
    ...(relatedJobs.length > 0 ? [{
      question: `Which jobs need ${subject.name}?`,
      answer: `Current job posts linked to ${subject.name} include ${relatedJobs.slice(0, 3).map((j) => j.title).join('; ')}.`,
    }] : []),
    ...(relatedBlogs.length > 0 ? [{
      question: `Which articles help with ${subject.name} preparation?`,
      answer: `Read ${relatedBlogs.slice(0, 3).map((b) => b.title).join('; ')} alongside your practice.`,
    }] : []),
  ] : [];

  // When the content team has written a full description for this subject, the generic count-based blocks are not repeated.
  const descText = stripIntroDate(subject.description).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const hasUniqueDescription = descText.length >= 600;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Categories', item: 'https://testgenius.pk/categories' },
        ...(subject.parent_id ? [{ '@type': 'ListItem', position: 2, name: parentCategoryName || 'Category', item: `https://testgenius.pk/categories/${parentCategorySlug}` }] : []),
        { '@type': 'ListItem', position: subject.parent_id ? 3 : 2, name: subject.name, item: `https://testgenius.pk/subject/${subject.slug}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: `${mcqName(subject.name)} MCQs`,
      url: `https://testgenius.pk/subject/${subject.slug}`,
      inLanguage: 'en',
      learningResourceType: 'Practice questions',
      educationalUse: 'practice',
      isAccessibleForFree: true,
      about: { '@type': 'Thing', name: subject.name },
      provider: { '@type': 'Organization', name: 'TestGenius', url: 'https://testgenius.pk' },
    },
    // Only emitted when the matching content is actually rendered below.
    ...(quizLd(subject.name, subject.slug, mcqPreview) ? [quizLd(subject.name, subject.slug, mcqPreview)!] : []),
    ...(faqLd(subjectFaqs) ? [faqLd(subjectFaqs)!] : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="relative bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-16 overflow-hidden border-b border-gray-100 dark:border-gray-800">
        <div className="absolute top-10 right-10 w-72 h-72 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-blob-1 pointer-events-none" />
        {/* Same max-width + padding as the navbar's own container (max-w-7xl,
            px-4 sm:px-6 lg:px-8) — the hero content now lines up edge to edge
            with the nav bar above it instead of looking narrower. */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <Link prefetch={false}
            href={subject.parent_id && parentCategorySlug ? `/categories/${parentCategorySlug}` : '/categories'}
            className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-[#7c3aed] text-sm mb-4 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {parentCategoryName || 'Categories'}
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">{subject.name}</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Last updated: {new Date(subject.updated_at || subject.created_at || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' })}</p>
          {subject.description && /<[a-z][\s\S]*>/i.test(subject.description)
            ? <div className="text-gray-600 dark:text-gray-400 mb-6 [&_a]:text-[#7c3aed] [&_a]:underline" dangerouslySetInnerHTML={{ __html: sanitizeHtml(stripIntroDate(subject.description)) }} />
            : <ExpandableDescription desktopClamp title={subject.name} className="text-gray-600 dark:text-gray-400" wrapperClassName="mb-6" text={stripIntroDate(subject.description) || `Practice MCQs and read articles about ${subject.name}`} />}

          <div className="mb-5"><ShareButtons url={`https://testgenius.pk/subject/${subject.slug}`} title={`${mcqName(subject.name)} MCQs with Answers - TestGenius`} /></div>

          <div className="flex items-center gap-2 flex-wrap mb-6">
            {stats.easy > 0 && <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">{stats.easy} Easy</span>}
            {stats.medium > 0 && <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">{stats.medium} Medium</span>}
            {stats.hard > 0 && <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400">{stats.hard} Hard</span>}
            <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-purple-100 text-[#7c3aed] dark:bg-purple-900/40">{stats.total.toLocaleString()} Total MCQs</span>
          </div>

          {/* Timed Quiz Mode + certificate — the upgrade path, not the front
              door. /quiz/[id] lives in the React app, proxied through this
              domain — intentionally still the raw UUID (subject.id), not
              the slug. That route is internal/authenticated and never
              crawled, and the quiz engine needs the real id anyway. */}
          {stats.total === 0 ? (
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 rounded-xl font-medium">
              <Brain className="w-5 h-5" /> No MCQs available yet - check back soon
            </div>
          ) : PORTAL_LINKS_ENABLED && isLoggedIn ? (
            <div className="flex flex-wrap items-center gap-3">
              <PortalLink href={`/quiz/${subject.id}`} className="inline-flex items-center gap-2 px-6 py-3 bg-[#7c3aed] text-white rounded-xl font-semibold hover:bg-[#6d28d9] transition shadow-lg shadow-purple-900/20">
                <Award className="w-5 h-5" /> Take Timed Quiz &amp; Earn Certificate
              </PortalLink>
              <Link prefetch={false} href={`/subject/${subject.slug}/practice`} className="inline-flex items-center gap-2 px-5 py-2.5 border-2 border-[#1e3a5f] dark:border-purple-400 text-[#1e3a5f] dark:text-purple-400 rounded-xl font-semibold hover:bg-[#1e3a5f] hover:text-white dark:hover:bg-purple-400 dark:hover:text-white transition text-sm">
                <Brain className="w-4.5 h-4.5" /> Start Free Practice
              </Link>
            </div>
          ) : (
            // Exactly 2 options, Start Free Practice first, then Sign in for
            // Unlimited Questions — each is its own card with a short
            // description directly underneath its own label, so it's
            // unambiguous which explanation belongs to which button (rather
            // than one shared caption line under both).
            <div className={`grid gap-4 max-w-xl ${PORTAL_LINKS_ENABLED ? 'sm:grid-cols-2' : ''}`}>
              <Link prefetch={false}
                href={`/subject/${subject.slug}/practice`}
                className="group flex flex-col gap-1.5 p-5 rounded-2xl bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] text-white shadow-lg shadow-purple-900/20 hover:scale-[1.02] active:scale-[0.98] transition"
              >
                <span className="inline-flex items-center gap-2 font-semibold text-sm">
                  <Brain className="w-4.5 h-4.5" /> Start Free Practice
                </span>
                <p className="text-xs text-white/80 leading-snug">
                  Attempt {Math.min(guestLimit, stats.total)} questions{mixPhrase(stats.easy, stats.medium, stats.hard) ? ` - ${mixPhrase(stats.easy, stats.medium, stats.hard)}` : ''}. No signup needed.
                </p>
              </Link>
              <PortalLink
                href="/login"
                className="group flex flex-col gap-1.5 p-5 rounded-2xl border-2 border-[#7c3aed] dark:border-purple-400 text-[#7c3aed] dark:text-purple-400 hover:bg-[#7c3aed] hover:text-white dark:hover:bg-purple-400 dark:hover:text-white transition"
              >
                <span className="inline-flex items-center gap-2 font-semibold text-sm">
                  <InfinityIcon className="w-4.5 h-4.5" /> Sign in for Unlimited Questions
                </span>
                <p className="text-xs opacity-80 leading-snug">
                  Create a free account to unlock unlimited practice, anytime.
                </p>
              </PortalLink>
            </div>
          )}
        </div>
      </div>

      {/* Same max-w-7xl + padding as the hero section above (and the navbar)
          — not the narrower max-w-4xl used by the Jobs/Articles sections
          below, so this section's edges line up exactly with the hero's
          instead of the page looking lopsided on large screens. */}
      {/* The crawlable content core of this page: this subject's own MCQs
          with answers, server-rendered (see SubjectMcqPreview). */}
      {/* 70 / 30 layout: MCQs, guide and FAQs on the left; practice summary, fresh MCQs and
          WhatsApp on the right (below the content on phones). */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:gap-10">
      <div className="min-w-0 space-y-10">
      {mcqPreview.length > 0 && (
        <SubjectMcqPreview subjectName={subject.name} subjectSlug={subject.slug} questions={mcqPreview} total={stats.total} />
      )}

      {stats.total > mcqPreview.length && mcqPreview.length > 0 && (
        <Link prefetch={false} href={`/subject/${subject.slug}/mcqs`} className="block rounded-2xl border border-purple-200 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-500/10 p-5 text-center hover:shadow-md transition">
          <span className="font-semibold text-[#7c3aed] dark:text-purple-300">Browse all {stats.total.toLocaleString()} {subject.name} questions with answers →</span>
          <span className="block text-xs text-gray-500 dark:text-gray-400 mt-1">{Math.ceil(stats.total / 50)} pages of 50 questions, each with the correct answer.</span>
        </Link>
      )}

      {/* Crawlable intro text for this subject — built from the live counts so
          it is unique per page and never stale. */}
      {stats.total > 0 && !hasUniqueDescription && (
        <section className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-2">About {mcqName(subject.name)} MCQs</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            Practice {stats.total.toLocaleString()} {subject.name} multiple-choice questions{parentCategoryName ? ` from ${parentCategoryName}` : ''},
            covering {levelsClause(stats.easy, stats.medium, stats.hard)}{countsList(stats.easy, stats.medium, stats.hard) ? ` (${countsList(stats.easy, stats.medium, stats.hard)})` : ''}. Attempt a batch, check
            each answer instantly and repeat as often as you like - free, with no signup.
            {parentCategorySlug && parentCategoryName && (
              <> Explore more subjects in <Link prefetch={false} href={`/categories/${parentCategorySlug}`} className="text-[#7c3aed] hover:underline">{parentCategoryName}</Link>.</>
            )}
          </p>
        </section>
      )}

      {stats.total > 0 && !hasUniqueDescription && (
        <section className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-2">How to study {subject.name}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-2">{guide.intro}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-2">{guide.plan}</p>
          {guide.samples.length > 0 && (
            <>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 mb-1">Examples of questions in this subject:</p>
              <ul className="list-disc pl-6 text-sm text-gray-600 dark:text-gray-400 space-y-1">
                {guide.samples.map((q) => <li key={q}>{q}</li>)}
              </ul>
            </>
          )}
        </section>
      )}

      <div className="space-y-10">
        {relatedJobs.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-1 flex items-center gap-2"><Briefcase className="w-5 h-5" /> Jobs that need {subject.name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Live job posts linked to this subject.</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {relatedJobs.map((job) => (
                <Link prefetch={false} key={job.id} href={`/jobs/${job.slug}`} className="group bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 p-4 hover:shadow-lg transition block">
                  <p className="font-medium text-sm text-gray-800 dark:text-gray-200 group-hover:text-[#7c3aed] transition line-clamp-1">{job.title}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">{job.company}{job.location && <><span>·</span><MapPin className="w-3 h-3" />{job.location}</>}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {relatedBlogs.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-1 flex items-center gap-2"><FileText className="w-5 h-5" /> Related Articles</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Read expert content on {subject.name}</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {relatedBlogs.map((blog) => (
                <Link prefetch={false} key={blog.id} href={`/blog/${blog.slug}`} className="group bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition block">
                  <div className="p-4">
                    <p className="font-medium text-sm text-gray-800 dark:text-gray-200 group-hover:text-[#7c3aed] transition mb-1.5 line-clamp-1">{blog.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">{blog.excerpt}</p>
                    <span className="text-xs text-gray-400 flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(blog.published_at || blog.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <FaqSection faqs={subjectFaqs} />
      </div>
      </div>

      <SubjectSidebar subjectSlug={subject.slug} total={stats.total} easy={stats.easy} medium={stats.medium} hard={stats.hard} latestQuestions={ownQuestions} />
      </div>
    </>
  );
}