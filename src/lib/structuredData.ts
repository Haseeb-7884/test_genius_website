import { plainText } from './seoText';
import { mcqName } from './mcqName';
import { bylineName, DEFAULT_AUTHOR } from './byline';
import { AUTHOR_PATH } from './author';

// Builders for the JSON-LD that search engines and answer engines read.
// Only fields that are really known are emitted (Google penalises made-up or
// empty values), and anything that cannot be parsed reliably is left out.
export const SITE_URL = 'https://testgenius.pk';
const LOGO_URL = `${SITE_URL}/apple-icon.png`;
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;
const CTX = 'https://schema.org';

const isoOrUndef = (d?: string | null) => {
  if (!d) return undefined;
  const t = new Date(d);
  return isNaN(t.getTime()) ? undefined : t.toISOString();
};
const compact = <T extends Record<string, unknown>>(o: T): T =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '')) as T;

export const publisherLd = () => ({
  '@type': 'Organization',
  name: 'TestGenius',
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: LOGO_URL },
});

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': CTX,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
  };
}

export interface FaqItem { question: string; answer: string }

export function faqLd(faqs?: FaqItem[] | null) {
  const clean = (faqs || []).filter((f) => f && f.question?.trim() && f.answer?.trim());
  if (clean.length === 0) return null;
  return {
    '@context': CTX,
    '@type': 'FAQPage',
    mainEntity: clean.map((f) => ({
      '@type': 'Question',
      name: f.question.trim(),
      acceptedAnswer: { '@type': 'Answer', text: f.answer.trim() },
    })),
  };
}

// ── Subject MCQ preview ─────────────────────────────────────────────────────
// The server-rendered MCQ sample on a subject page, described as a Quiz made
// of Questions with their accepted answers (plus the explanation when one
// exists) — the structured-data twin of components/subject/
// SubjectMcqPreview.tsx. Only questions that are actually rendered on the
// page are listed, and only with the answer the page itself shows.
export interface QuizQuestionInput {
  question_text: string;
  explanation?: string | null;
  options: { option_text: string; is_correct: boolean }[];
}

export function quizLd(subjectName: string, slug: string, questions: QuizQuestionInput[]) {
  const clean = (questions || []).filter((q) => q.question_text?.trim() && q.options?.some((o) => o.is_correct));
  if (clean.length === 0) return null;
  return {
    '@context': CTX,
    '@type': 'Quiz',
    name: `${mcqName(subjectName)} MCQs with Answers`,
    url: `${SITE_URL}/subject/${slug}`,
    inLanguage: 'en',
    isAccessibleForFree: true,
    provider: publisherLd(),
    about: { '@type': 'Thing', name: subjectName },
    hasPart: clean.map((q) => {
      const correct = q.options.find((o) => o.is_correct);
      return {
        '@type': 'Question',
        name: q.question_text.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: q.explanation?.trim() ? `${correct?.option_text} — ${q.explanation.trim()}` : correct?.option_text,
        },
      };
    }),
  };
}

// ── Articles ────────────────────────────────────────────────────────────────
export interface ArticleInput {
  slug: string; title: string; content?: string | null; excerpt?: string | null; meta_description?: string | null;
  cover_image_url?: string | null; tags?: string[] | null; author_name?: string | null;
  published_at?: string | null; created_at: string; updated_at?: string | null;
}
export function articleLd(b: ArticleInput, description: string, section?: string | null) {
  const url = `${SITE_URL}/blog/${b.slug}`;
  const words = b.content ? plainText(b.content).split(/\s+/).filter(Boolean).length : undefined;
  return compact({
    '@context': CTX,
    '@type': 'Article',
    headline: plainText(b.title).slice(0, 110),
    description,
    image: [b.cover_image_url || DEFAULT_IMAGE],
    datePublished: isoOrUndef(b.published_at || b.created_at),
    dateModified: isoOrUndef(b.updated_at || b.published_at || b.created_at),
    // Same name as the visible byline (lib/byline.ts), as a Person (E-E-A-T: identifiable authorship).
    author: bylineName(b.author_name) === DEFAULT_AUTHOR
      ? { '@type': 'Person', name: DEFAULT_AUTHOR, url: `${SITE_URL}${AUTHOR_PATH}` }
      : { '@type': 'Person', name: bylineName(b.author_name) },
    publisher: publisherLd(),
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    inLanguage: 'en',
    articleSection: section || undefined,
    keywords: b.tags && b.tags.length ? b.tags.join(', ') : undefined,
    wordCount: words,
  });
}

// ── Jobs ────────────────────────────────────────────────────────────────────
export interface JobInput {
  id: string; slug: string; title: string; company: string; company_logo_url?: string | null; banner_image_url?: string | null;
  location?: string | null; job_type: string; description: string; requirements?: string | null;
  salary_range?: string | null; published_at?: string | null; created_at: string; expires_at?: string | null;
  apply_url?: string | null;
}

const EMPLOYMENT: Record<string, string> = {
  'full-time': 'FULL_TIME', 'part-time': 'PART_TIME', contract: 'CONTRACTOR', internship: 'INTERN', remote: 'FULL_TIME',
};

// "Rs. 50,000 - 80,000 per month" → a proper salary object. Free text that
// can't be understood reliably is omitted rather than guessed.
export function salaryLd(range?: string | null) {
  if (!range) return undefined;
  const nums = (range.replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number).filter((n) => n >= 1000);
  if (nums.length === 0) return undefined;
  const lower = range.toLowerCase();
  const unit = /\b(year|annum|annual|yearly|p\.a)/.test(lower) ? 'YEAR' : /\bhour/.test(lower) ? 'HOUR' : /\bweek/.test(lower) ? 'WEEK' : /\bday/.test(lower) ? 'DAY' : 'MONTH';
  const value = nums.length >= 2
    ? { '@type': 'QuantitativeValue', minValue: Math.min(nums[0], nums[1]), maxValue: Math.max(nums[0], nums[1]), unitText: unit }
    : { '@type': 'QuantitativeValue', value: nums[0], unitText: unit };
  return { '@type': 'MonetaryAmount', currency: 'PKR', value };
}

// City / province named in the job's location -> the province/territory for schema addressRegion.
// Only filled when the location clearly names one — never guessed.
const REGION_PATTERNS: [RegExp, string][] = [
  [/islamabad/i, 'Islamabad Capital Territory'],
  [/punjab|lahore|faisalabad|multan|gujranwala|sialkot|bahawalpur|sargodha|rawalpindi|sahiwal|gujrat|jhelum/i, 'Punjab'],
  [/sindh|karachi|hyderabad|sukkur|larkana|nawabshah|mirpurkhas/i, 'Sindh'],
  [/khyber|kpk|k\.p\.k|peshawar|mardan|abbottabad|swat|kohat|bannu|dera ismail/i, 'Khyber Pakhtunkhwa'],
  [/balochistan|quetta|gwadar|turbat|khuzdar/i, 'Balochistan'],
  [/azad|ajk|muzaffarabad|mirpur/i, 'Azad Jammu and Kashmir'],
  [/gilgit|baltistan|skardu/i, 'Gilgit-Baltistan'],
];
export function regionOf(location?: string | null): string | undefined {
  if (!location) return undefined;
  for (const [re, region] of REGION_PATTERNS) if (re.test(location)) return region;
  return undefined;
}

export function jobPostingLd(j: JobInput, description: string) {
  const url = `${SITE_URL}/jobs/${j.slug}`;
  const remote = j.job_type === 'remote';
  const html = `${j.description || ''}${j.requirements ? `<h3>Requirements</h3>${j.requirements}` : ''}`;
  return compact({
    '@context': CTX,
    '@type': 'JobPosting',
    title: plainText(j.title),
    description: html || description,
    datePosted: isoOrUndef(j.published_at || j.created_at),
    validThrough: isoOrUndef(j.expires_at),
    employmentType: EMPLOYMENT[j.job_type] || 'OTHER',
    hiringOrganization: compact({ '@type': 'Organization', name: j.company, logo: j.company_logo_url || undefined }),
    jobLocation: {
      '@type': 'Place',
      address: compact({ '@type': 'PostalAddress', addressLocality: j.location || undefined, addressRegion: regionOf(j.location), addressCountry: 'PK' }),
    },
    jobLocationType: remote ? 'TELECOMMUTE' : undefined,
    applicantLocationRequirements: remote ? { '@type': 'Country', name: 'Pakistan' } : undefined,
    baseSalary: salaryLd(j.salary_range),
    identifier: { '@type': 'PropertyValue', name: j.company, value: j.id },
    image: j.banner_image_url || undefined,
    url,
    mainEntityOfPage: url,
    inLanguage: 'en',
  });
}

// JSON for a <script type="application/ld+json"> tag. "<" is escaped so content
// containing "</script>" can never break out of the tag.
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
