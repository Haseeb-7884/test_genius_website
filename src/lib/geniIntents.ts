// Function 1 of Geni's local (no external AI) answer system: a fully
// deterministic intent matcher for the public website widget.
//
// How it works, end to end: normalize the visitor's message → walk this
// ordered list of intents, most specific first → the first intent whose
// `test()` returns true handles the question → its `handle()` either
// returns a reviewed static sentence or fetches real data (geniData.ts) and
// slots it into a template. If nothing matches, or a handler throws, the
// visitor gets an honest fallback line — never a guess, never an invented
// fact, and never a call out to Groq or any other model.
//
// Order matters a lot here: intents are checked top to bottom and the
// FIRST match wins, so narrow/specific patterns are listed before broad
// catch-alls (e.g. "how do I apply for a job" is caught by HOW_JOBS_WORK
// before the generic job-search intent ever sees it).
import { PORTAL_LINKS_ENABLED } from './siteConfig';
import {
  normalize, pick, extractSearchTerm, extractPageSearchTerm, hasQuantityPhrase,
  SITE_OVERVIEW, HOW_QUIZZES_WORK, HOW_CERTIFICATES_WORK, HOW_JOBS_WORK, HOW_BLOG_COMMENTS_WORK,
  ACCOUNTS_INFO, ACCOUNTS_PRICING, ACCOUNTS_SIGNUP, CONTENT_MANAGEMENT_BOUNDARY, PERSONAL_DATA_BOUNDARY,
  GREETING, CLOSING_REMARK, IDENTITY, FALLBACK,
} from './geniLocalAnswers';
import { getPlatformStats, listCategories, searchJobs, searchBlogs, getLatestUpdates } from './geniData';

interface GeniIntent {
  id: string;
  test: (norm: string) => boolean;
  handle: (norm: string) => Promise<string> | string;
}

// ── Handlers with real logic (the rest just return a static pick()) ───────

// Same pattern as handlePlatformStats below: one intent, but the reply
// branches by what was actually asked, so "is it free" and "how do I sign
// up" — two different questions that both mention "account" — don't read
// back the identical paragraph.
function handleAccountsInfo(norm: string): string {
  const wantsPricing = /\b(pay|cost|price|paid|fee|charge)\b/.test(norm) || norm.includes('is it free');
  // No "&& includes('account')" here — the outer test() already only lets
  // account-related messages reach this handler at all, so "how do I sign
  // up" (no literal word "account") still correctly reads as sign-up intent.
  const wantsSignup = /\b(create|sign up|register|make|open|signup)\b/.test(norm);
  if (wantsPricing) return pick(ACCOUNTS_PRICING);
  if (wantsSignup) return pick(ACCOUNTS_SIGNUP);
  return pick(ACCOUNTS_INFO);
}

async function handlePlatformStats(norm: string): Promise<string> {
  const stats = await getPlatformStats();
  const wantsQuestions = /\b(question|mcq)/.test(norm);
  const wantsStudents = /\b(student|user|member)/.test(norm);
  const wantsCertificates = /\bcertificate/.test(norm);
  const wantsPassRate = /pass(ing)? rate|success rate/.test(norm);
  const wantsJobs = /\bjob/.test(norm);
  const wantsBlogs = /\b(blog|article)/.test(norm);
  const askedCount = [wantsQuestions, wantsStudents, wantsCertificates, wantsPassRate, wantsJobs, wantsBlogs]
    .filter(Boolean).length;

  if (askedCount === 1) {
    if (wantsQuestions) return `We currently have ${stats.totalMcqQuestions.toLocaleString()} MCQs across all categories.`;
    if (!PORTAL_LINKS_ENABLED && (wantsStudents || wantsCertificates || wantsPassRate)) return `TestGenius is a free practice, articles and jobs website — there are no student accounts, certificates or pass rates to report right now.`;
    if (wantsStudents) return `${stats.registeredStudents.toLocaleString()} students are registered on TestGenius right now.`;
    if (wantsCertificates) return `${stats.certificatesIssued.toLocaleString()} certificates have been issued so far.`;
    if (wantsPassRate) return `The average pass rate across all quiz attempts is ${stats.averagePassRatePercent}%.`;
    if (wantsJobs) return `We currently have ${stats.totalJobs} job listing${stats.totalJobs === 1 ? '' : 's'} live.`;
    if (wantsBlogs) return `We currently have ${stats.totalBlogs} blog article${stats.totalBlogs === 1 ? '' : 's'} published.`;
  }
  // Ambiguous, generic ("give me your stats"), or asked about more than one
  // thing at once — show the full picture rather than guess which one part
  // they meant.
  if (!PORTAL_LINKS_ENABLED) {
    return `Right now TestGenius has ${stats.totalMcqQuestions.toLocaleString()} free MCQs to practice, ${stats.totalJobs} job listing${stats.totalJobs === 1 ? '' : 's'} and ${stats.totalBlogs} blog article${stats.totalBlogs === 1 ? '' : 's'} live.`;
  }
  return `Right now TestGenius has ${stats.totalMcqQuestions.toLocaleString()} MCQs, ${stats.registeredStudents.toLocaleString()} registered students, ${stats.certificatesIssued.toLocaleString()} certificates issued, and an average pass rate of ${stats.averagePassRatePercent}%. We also have ${stats.totalJobs} job listing${stats.totalJobs === 1 ? '' : 's'} and ${stats.totalBlogs} blog article${stats.totalBlogs === 1 ? '' : 's'} live.`;
}

async function handleCategoryCheck(norm: string): Promise<string> {
  const term = extractSearchTerm(norm);
  const categories = await listCategories();

  // A 1-2 character term (a stray keystroke like "H", or anything this
  // short) makes the substring match below match almost ANY category —
  // "h" is a substring of most names in English. Treated the same as no
  // term at all rather than pretending to have searched for it.
  if (!term || term.length < 3) {
    const names = categories.map((c) => c.name).join(', ') || 'nothing published yet';
    return `Here's what we currently cover: ${names}. Browse all of them at /categories.`;
  }

  // Subcategories first — that's almost always what someone means by a
  // specific subject name ("Urdu", "NTS", "Biology").
  for (const cat of categories) {
    for (const sub of cat.subcategories) {
      const subLower = sub.name.toLowerCase();
      if (subLower.includes(term) || term.includes(subLower)) {
        return `Yes — we've got ${sub.name} under ${cat.name}, with ${sub.totalMCQs} MCQs ready to practice. Check it out at /subject/${sub.slug}.`;
      }
    }
    const catLower = cat.name.toLowerCase();
    if (catLower.includes(term) || term.includes(catLower)) {
      const subNames = cat.subcategories.map((s) => s.name).join(', ') || 'no subcategories yet';
      return `Yes — we have a ${cat.name} category, covering: ${subNames}. Browse it at /categories/${cat.slug}.`;
    }
  }

  const names = categories.map((c) => c.name).join(', ') || 'nothing published yet';
  return `I don't see a category matching "${term}" specifically. What we do have right now is: ${names}. Take a look at /categories, or check back later — new subjects get added regularly.`;
}

async function handleJobSearch(norm: string): Promise<string> {
  const term = extractSearchTerm(norm);
  if (!term) return `You can browse all our current job listings at /jobs.`;
  const jobs = await searchJobs(term);
  if (jobs.length === 0) {
    return `I don't see any job listings matching "${term}" right now. New jobs get posted regularly — check /jobs, or come back and ask again later.`;
  }
  const lines = jobs.map((j) => `• ${j.title}${j.company ? ` at ${j.company}` : ''}${j.location ? ` (${j.location})` : ''} — ${j.url}`);
  return `Found ${jobs.length} job listing${jobs.length === 1 ? '' : 's'} matching "${term}":\n${lines.join('\n')}`;
}

// ── Function 2: latest job / blog / category — always a link, per the
// agreed design, since all three have real pages on the site. "Propose
// action" doesn't need its own reasoning step here: the output type (link)
// is a fixed property of each of these intents, not something inferred at
// question-time — so this is get input -> identify intent -> fetch -> print
// link, collapsing the middle two conceptual steps into one lookup. ──────
async function handleLatestJob(): Promise<string> {
  const { latestJob } = await getLatestUpdates();
  if (!latestJob) return "We don't have any job listings published yet — check back soon, or browse what's there at /jobs.";
  return `Latest job: "${latestJob.title}"${latestJob.company ? ` at ${latestJob.company}` : ''} — ${latestJob.url}`;
}

async function handleLatestBlog(): Promise<string> {
  const { latestBlog } = await getLatestUpdates();
  if (!latestBlog) return "We don't have any blog articles published yet — check back soon, or browse what's there at /blog.";
  return `Latest article: "${latestBlog.title}" — ${latestBlog.url}`;
}

async function handleLatestCategory(): Promise<string> {
  const { latestCategory } = await getLatestUpdates();
  if (!latestCategory) return "We don't have any categories published yet — check /categories for what's currently available.";
  return latestCategory.parentName
    ? `Latest subject added: "${latestCategory.name}" under ${latestCategory.parentName} — ${latestCategory.url}`
    : `Latest category added: "${latestCategory.name}" — ${latestCategory.url}`;
}

// Catch-all for "what's new" style questions that don't name a specific
// type, or that name more than one (e.g. "any new jobs or blogs") — shows
// everything available in one consistent, systemized list rather than
// guessing which one thing was meant.
async function handleLatestGeneral(): Promise<string> {
  const { latestJob, latestBlog, latestCategory } = await getLatestUpdates();
  const lines: string[] = [];
  if (latestJob) lines.push(`• Latest job: "${latestJob.title}"${latestJob.company ? ` at ${latestJob.company}` : ''} — ${latestJob.url}`);
  if (latestBlog) lines.push(`• Latest article: "${latestBlog.title}" — ${latestBlog.url}`);
  if (latestCategory) {
    lines.push(latestCategory.parentName
      ? `• Latest subject: "${latestCategory.name}" under ${latestCategory.parentName} — ${latestCategory.url}`
      : `• Latest category: "${latestCategory.name}" — ${latestCategory.url}`);
  }
  if (lines.length === 0) return "Nothing's been published yet — check back soon!";
  return `Here's what's newest on TestGenius:\n${lines.join('\n')}`;
}

// ── Site-structure awareness — "what's on the disclaimer page", "which
// section covers job listings" ─────────────────────────────────────────
// Grounded directly in the real <h2> headings on each page (pulled from
// src/app/{disclaimer,terms,privacy}/page.tsx) — nothing here is invented,
// so if a page's actual sections ever change, this list needs updating to
// match (there's no way for it to drift out of sync automatically, since
// it's a separate static list, not a live read of the page content).
interface PageSection { page: string; url: string; section: string; keywords: string[] }

const SITE_MAP: PageSection[] = [
  // Disclaimer
  { page: 'Disclaimer', url: '/disclaimer', section: 'Educational Content', keywords: ['educational content', 'study resource', 'exam outcome', 'exam prep'] },
  { page: 'Disclaimer', url: '/disclaimer', section: 'Certificates', keywords: ['certificate', 'certification', 'credential', 'qualification'] },
  { page: 'Disclaimer', url: '/disclaimer', section: 'Job Listings', keywords: ['job listing', 'employer', 'hiring', 'job posting'] },
  { page: 'Disclaimer', url: '/disclaimer', section: 'No Professional Advice', keywords: ['professional advice', 'legal advice', 'financial advice', 'career advice'] },
  { page: 'Disclaimer', url: '/disclaimer', section: 'External Links', keywords: ['external link', 'external website', 'third party site'] },
  { page: 'Disclaimer', url: '/disclaimer', section: '"As Is" Basis', keywords: ['as is', 'warranty', 'uninterrupted availability'] },
  { page: 'Disclaimer', url: '/disclaimer', section: 'Limitation of Liability', keywords: ['liability', 'loss or damage'] },
  { page: 'Disclaimer', url: '/disclaimer', section: 'Changes to This Disclaimer', keywords: ['changes to disclaimer'] },
  // Terms & Conditions
  { page: 'Terms & Conditions', url: '/terms', section: 'Acceptance of Terms', keywords: ['acceptance of terms'] },
  { page: 'Terms & Conditions', url: '/terms', section: 'Description of Service', keywords: ['description of service', 'what testgenius provides'] },
  { page: 'Terms & Conditions', url: '/terms', section: 'User Accounts', keywords: ['user account', 'account credentials', 'suspend my account'] },
  { page: 'Terms & Conditions', url: '/terms', section: 'Acceptable Use', keywords: ['acceptable use', 'unauthorized access', 'prohibited use'] },
  { page: 'Terms & Conditions', url: '/terms', section: 'Content and Intellectual Property', keywords: ['intellectual property', 'copyright', 'content ownership'] },
  { page: 'Terms & Conditions', url: '/terms', section: 'Certificates', keywords: ['certificate', 'certification', 'credential', 'qualification'] },
  { page: 'Terms & Conditions', url: '/terms', section: 'Job Listings', keywords: ['job listing', 'employer'] },
  { page: 'Terms & Conditions', url: '/terms', section: 'Termination', keywords: ['termination', 'account suspension', 'ban'] },
  { page: 'Terms & Conditions', url: '/terms', section: 'Limitation of Liability', keywords: ['liability'] },
  { page: 'Terms & Conditions', url: '/terms', section: 'Changes to These Terms', keywords: ['changes to terms'] },
  // Privacy Policy
  { page: 'Privacy Policy', url: '/privacy', section: 'Information We Collect', keywords: ['information we collect', 'data collected', 'what data'] },
  { page: 'Privacy Policy', url: '/privacy', section: 'How We Use Your Information', keywords: ['how information is used', 'use your data'] },
  { page: 'Privacy Policy', url: '/privacy', section: 'Third-Party Services', keywords: ['third party service', 'supabase', 'google sign-in'] },
  { page: 'Privacy Policy', url: '/privacy', section: 'Cookies', keywords: ['cookie', 'cookies'] },
  { page: 'Privacy Policy', url: '/privacy', section: 'Data Storage & Security', keywords: ['data security', 'data storage', 'encryption'] },
  { page: 'Privacy Policy', url: '/privacy', section: 'Your Rights', keywords: ['your rights', 'delete my account', 'delete my data', 'data request'] },
  { page: 'Privacy Policy', url: '/privacy', section: "Children's Privacy", keywords: ['children privacy', 'child privacy', 'kids data'] },
  { page: 'Privacy Policy', url: '/privacy', section: 'Changes to This Policy', keywords: ['changes to privacy policy'] },
];

const SITE_PAGES = [
  { match: 'disclaimer', page: 'Disclaimer', url: '/disclaimer' },
  { match: 'terms', page: 'Terms & Conditions', url: '/terms' },
  { match: 'privacy', page: 'Privacy Policy', url: '/privacy' },
];

function handlePageLocation(norm: string): string {
  // Whole-page structure question — "what's on the disclaimer page",
  // "what sections does terms have".
  const pageMatch = SITE_PAGES.find((p) => norm.includes(p.match));
  if (pageMatch) {
    const sections = SITE_MAP.filter((s) => s.page === pageMatch.page).map((s) => s.section);
    if (sections.length > 0) {
      return `The ${pageMatch.page} page (${pageMatch.url}) covers: ${sections.join(', ')}.`;
    }
  }

  // Specific-topic question — "which section talks about job listings",
  // "where's the cookie policy". Uses its own extractor, NOT
  // extractSearchTerm — that one strips "job"/"blog"/"category" as noise
  // (correct for job/blog/category search), which would gut a phrase like
  // "job listings" down to nothing here, where those are exactly the words
  // that need to survive to match a real section name.
  const term = extractPageSearchTerm(norm);
  if (term) {
    const matches = SITE_MAP.filter((s) =>
      s.section.toLowerCase().includes(term) || term.includes(s.section.toLowerCase()) ||
      s.keywords.some((k) => term.includes(k) || k.includes(term))
    );
    if (matches.length > 0) {
      const unique = Array.from(new Map(matches.map((m) => [`${m.page}|${m.section}`, m])).values());
      const lines = unique.map((m) => `• "${m.section}" on the ${m.page} page — ${m.url}`);
      return `Here's where to find that:\n${lines.join('\n')}`;
    }
  }

  return "I couldn't pin down exactly what you're looking for — our legal pages are at /terms, /privacy, and /disclaimer, or you can reach out at support@testgenius.com.";
}

async function handleBlogSearch(norm: string): Promise<string> {
  const term = extractSearchTerm(norm);
  if (!term) return `You can browse all our blog articles at /blog.`;
  const articles = await searchBlogs(term);
  if (articles.length === 0) {
    return `I don't see any articles matching "${term}" right now. Check /blog to browse everything we've published, or come back and ask again later.`;
  }
  const lines = articles.map((a) => `• ${a.title} — ${a.url}`);
  return `Found ${articles.length} article${articles.length === 1 ? '' : 's'} matching "${term}":\n${lines.join('\n')}`;
}

// ── Ordered intent list — most specific first, fallback always last ───────

// Membership-based rather than exact-phrase matching — "okay thank you",
// "thank you so much", "ok cool thanks" etc. are all real, common ways to
// say the same thing, and enumerating every combination as an exact phrase
// missed some of them during testing (see the verification pass before
// this). Every word in the message has to be a "closing" word, so a real
// question that merely contains "thanks" somewhere ("thanks, but where are
// the CSS MCQs?") still falls through correctly, since not every word in
// that sentence is in this set.
const CLOSING_WORDS = new Set([
  'ok', 'okay', 'thanks', 'thank', 'you', 'thankyou', 'cool', 'got', 'it',
  'alright', 'great', 'nice', 'good', 'perfect', 'awesome', 'so', 'much', 'very', 'yep', 'yeah', 'sure',
  // "good bye" was falling through to the category-search catch-all
  // because "good" was covered but "bye" wasn't — a 2-word farewell needs
  // EVERY word recognized (see the test() below), not just one of them.
  'bye', 'goodbye', 'byee', 'cya', 'farewell',
]);

const GREETING_STARTERS = /^(hi|hello|hey|hiya|salam|assalam\w*|yo|greetings|good morning|good afternoon|good evening)\b/;
const GREETING_FILLER_WORDS = new Set([
  'geni', 'how', 'are', 'you', 'doing', 'today', 'there', 'friend', 'buddy',
  'whats', 'up', 'good', 'morning', 'afternoon', 'evening',
]);

// Shared "is this a latest/newest question" signal, used by all four
// Function-2 intents below. Deliberately doesn't include a bare "new" —
// too broad, would misfire on things like "how do I create a new account".
const LATEST_SIGNAL = /\b(latest|newest|recently|recent)\b|what.?s new|anything new|any new update|just posted|just added/;

const INTENTS: GeniIntent[] = [
  {
    id: 'closing_remark',
    test: (n) => {
      const words = n.split(' ').filter(Boolean);
      return words.length > 0 && words.length <= 5 && words.every((w) => CLOSING_WORDS.has(w));
    },
    handle: () => pick(CLOSING_REMARK),
  },
  {
    id: 'greeting',
    // A flat word-count cap ("hi geni how are you" is 5 words) was
    // rejecting real greetings just for being slightly longer than
    // expected. Same fix as CLOSING_WORDS below: starts with a real
    // greeting word, and everything after it is ALSO just greeting-flavored
    // filler ("geni", "how are you doing today") rather than a real
    // question — a genuine question that happens to open with "hi"
    // ("hi do you have any jobs") still correctly falls through, since
    // "jobs" isn't filler.
    test: (n) => {
      const words = n.split(' ').filter(Boolean);
      if (words.length === 0 || words.length > 7) return false;
      if (GREETING_STARTERS.test(n)) {
        return words.slice(1).every((w) => GREETING_FILLER_WORDS.has(w));
      }
      // No leading greeting word ("hi", "hello", ...) — bare small talk
      // like "how are you" or "whats up" on its own still needs to be
      // caught here, not fall through to the category-search catch-all.
      // Safe because every word must ALSO be filler: "how do quizzes
      // work" still correctly misses this (quizzes/work aren't filler)
      // and reaches how_quizzes_work below instead.
      return words.every((w) => GREETING_FILLER_WORDS.has(w));
    },
    handle: () => pick(GREETING),
  },
  {
    // "hi who are you", bare "who are you", "what is geni", "your name" —
    // an identity question about Geni itself. Must come before every
    // topic-search intent below, or a message like "who are you" (no
    // recognized category name in it) falls all the way through to the
    // bare-topic catch-all and gets treated as a failed category search.
    id: 'identity',
    test: (n) =>
      (/\b(who|what)\b/.test(n) && /\b(are you|is geni|r u)\b/.test(n)) ||
      n.includes('your name') || n === 'geni',
    handle: () => pick(IDENTITY),
  },
  {
    id: 'latest_job',
    test: (n) => LATEST_SIGNAL.test(n) && /\bjob/.test(n) && !/categor|subject|blog|article/.test(n),
    handle: handleLatestJob,
  },
  {
    id: 'latest_blog',
    test: (n) => LATEST_SIGNAL.test(n) && /\b(blog|article|post)\b/.test(n) && !/\bjob/.test(n) && !/categor|subject/.test(n),
    handle: handleLatestBlog,
  },
  {
    id: 'latest_category',
    test: (n) => LATEST_SIGNAL.test(n) && /categor|subject/.test(n) && !/\bjob/.test(n) && !/\b(blog|article)\b/.test(n),
    handle: handleLatestCategory,
  },
  {
    // Catches "latest"/"newest" mentions that don't name a specific type,
    // or name more than one — always AFTER the three specific checks above,
    // so it only ever fires when none of them matched.
    id: 'latest_general',
    test: (n) => LATEST_SIGNAL.test(n),
    handle: handleLatestGeneral,
  },
  // Moved ahead of every how_X_work intent below: a question about the
  // visitor's OWN history ("how many attempts did I take", "how many
  // certificates have I earned", "how many jobs have I applied for") needs
  // to be caught here first, or it gets swallowed by the general-process
  // explanation intents (how_quizzes_work etc.) just because it happens to
  // share a keyword like "attempt" or "certificate". See the test logic
  // below for exactly how it tells the two apart.
  {
    id: 'personal_data_boundary',
    test: (n) => {
      const hasPersonalNoun = /\b(score|certificate|history|application|applied|progress|result|attempt|notification|ticket|quiz|mcq)/.test(n);
      // Either an explicit "my"/"I've", or "I" paired with a completed-
      // action verb ("did", "took", "have ... taken", etc.) — that verb is
      // what separates "how many attempts did I take" (personal history)
      // from "how do I attempt MCQs" (asking about the process, no
      // completed-action verb present).
      const hasFirstPerson =
        /\b(my|i've|ive|me)\b/.test(n) ||
        (/\bi\b/.test(n) && /\b(did|took|have|attempted|completed|passed|failed|taken)\b/.test(n));
      return hasPersonalNoun && hasFirstPerson;
    },
    handle: () => pick(PERSONAL_DATA_BOUNDARY),
  },
  {
    // "mcq"/"attempt" included as synonyms for "quiz" — "how do I attempt
    // MCQs" is the same question as "how do quizzes work", just worded
    // differently. personal_data_boundary above already intercepts the
    // "how many attempts did I..." (history) version of this, so this one
    // is safe to broaden without swallowing that case.
    id: 'how_quizzes_work',
    test: (n) => (/\bhow\b/.test(n) && /(quiz|mcq|attempt)/.test(n)) || n.includes('practice mode') || (n.includes('quiz mode') && n.includes('practice')),
    handle: () => pick(HOW_QUIZZES_WORK),
  },
  {
    id: 'how_certificates_work',
    test: (n) => n.includes('certificate') && (/\bhow\b/.test(n) || /\b(get|earn|receive|issue)/.test(n)),
    handle: () => pick(HOW_CERTIFICATES_WORK),
  },
  {
    id: 'how_jobs_work',
    // "can I apply directly on the site" doesn't say "job" at all but is
    // clearly the same question — broadened beyond requiring the word "job".
    test: (n) => /\bapply\b/.test(n) && (/\bjob/.test(n) || n.includes('on the site') || n.includes('on this site') || n.includes('directly') || n.includes('here')),
    handle: () => pick(HOW_JOBS_WORK),
  },
  {
    id: 'how_blog_comments_work',
    // "do comments need approval" doesn't mention "blog"/"article" — the
    // word "comment" plus an approval/moderation word is specific enough
    // on its own.
    test: (n) => n.includes('comment') && (n.includes('blog') || n.includes('article') || n.includes('approv') || n.includes('moderat')),
    handle: () => pick(HOW_BLOG_COMMENTS_WORK),
  },
  {
    id: 'accounts_info',
    test: (n) =>
      (n.includes('account') && /\b(need|free|sign up|register|required|create|make|open)\b/.test(n)) ||
      n.includes('is it free') || n.includes('do i need to pay') ||
      n.includes('sign up') || n.includes('signup') || /\bregister\b/.test(n),
    handle: handleAccountsInfo,
  },
  {
    id: 'content_management_boundary',
    test: (n) => /\b(add|create|edit|update|delete|remove|upload)\b/.test(n) && /\b(categor|quiz|job|blog|article)/.test(n),
    handle: () => pick(CONTENT_MANAGEMENT_BOUNDARY),
  },
  {
    id: 'platform_stats',
    // "what's the pass rate" and "give me your stats" have no "how many" /
    // "count of" phrase at all — "rate" and "stats" already imply a number
    // is being asked for, so those two get their own direct trigger instead
    // of requiring hasQuantityPhrase.
    test: (n) =>
      (hasQuantityPhrase(n) && /\b(question|mcq|student|user|member|certificate|job|blog|article|pass)/.test(n)) ||
      /pass(ing)? rate|success rate/.test(n) || n.includes('stats') || n.includes('statistics'),
    handle: handlePlatformStats,
  },
  {
    // Requires an explicit "page"/"section" word alongside a question word
    // — that's what keeps this from colliding with "where can I find jobs"
    // (wants to browse real jobs, handled by job_search below) vs. "where's
    // the job listings section" (wants the Disclaimer/Terms clause about
    // job listings, handled here).
    id: 'page_location',
    test: (n) =>
      /\b(where|which|what)\b/.test(n) &&
      (n.includes('section') || n.includes('page') || n.includes('policy') || /\b(disclaimer|terms|privacy)\b/.test(n)),
    handle: handlePageLocation,
  },
  {
    id: 'category_check',
    test: (n) => /categor|subject|mcqs on|mcqs for|questions on|questions about|questions for|quiz on|quiz for|quizzes on|quizzes for/.test(n),
    handle: handleCategoryCheck,
  },
  {
    id: 'job_search',
    test: (n) => n.includes('job'),
    handle: handleJobSearch,
  },
  {
    id: 'blog_search',
    test: (n) => n.includes('blog') || n.includes('article'),
    handle: handleBlogSearch,
  },
  {
    id: 'site_overview',
    test: (n) =>
      n.includes('about this website') || n.includes('about testgenius') || n.includes('what is testgenius') ||
      n.includes('what is this website') || n.includes('what is this site') || n.includes('what do you do') ||
      n.includes('tell me about') || n.includes('what can you do'),
    handle: () => pick(SITE_OVERVIEW),
  },
  // Last resort before the true fallback: nothing more specific matched —
  // no greeting, no "how X works", no explicit job/blog keyword, not even
  // the explicit "questions about X" / "category for X" phrasing the
  // category_check intent above listens for. Per Usman: the whole site IS
  // MCQs + categories + jobs + articles, so a bare topic mention with no
  // other signal at all ("Auqaf", "CSS", "8th class") should still be read
  // as "do you have this subject", not shrugged off with a generic "I don't
  // understand." Reuses the exact same handler (and its existing, already-
  // honest "don't have that one yet — here's what we do have, check back
  // later" reply for a genuine non-match) rather than inventing new copy.
  {
    id: 'bare_topic_category_check',
    test: (n) => n.trim().length > 0,
    handle: handleCategoryCheck,
  },
  {
    id: 'fallback',
    test: () => true,
    handle: () => pick(FALLBACK),
  },
];

// Single entry point route.ts calls. Wraps every handler in try/catch so a
// Supabase hiccup on one intent degrades to the fallback line instead of
// crashing the request.
export async function matchIntent(raw: string): Promise<string> {
  const norm = normalize(raw);
  for (const intent of INTENTS) {
    if (intent.test(norm)) {
      try {
        return await intent.handle(norm);
      } catch (err) {
        console.error(`[Geni local] intent "${intent.id}" failed:`, err);
        return pick(FALLBACK);
      }
    }
  }
  return pick(FALLBACK);
}
