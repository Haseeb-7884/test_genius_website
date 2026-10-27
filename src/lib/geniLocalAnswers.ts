// Static content + small text utilities for Geni's local (non-AI) answer
// engine — Function 1 of the planned 3-function system.
//
// No external API call happens anywhere in this file. Every line of text
// below was either hand-written and reviewed (for static site info, mined
// from the old geniPrompt.ts feature list so nothing here makes a claim the
// site doesn't back up) or is a template that gets filled in with real data
// fetched elsewhere (geniData.ts). Multiple phrasings per topic so replies
// don't feel identical every single time, without any generation happening
// — picking one of several pre-written sentences isn't AI, it's just
// variety, and it can never produce a wrong fact because the facts never
// change based on which variant gets picked.

export function normalize(text: string): string {
  return text.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function pick(variants: string[]): string {
  return variants[Math.floor(Math.random() * variants.length)];
}

// Words stripped out when pulling a search term ("Urdu" out of "do you have
// any Urdu category") — a mix of generic filler and the domain words that
// every question in this general area already contains, so they'd otherwise
// swallow the one word that actually matters.
const STOPWORDS = new Set([
  'is', 'there', 'a', 'an', 'the', 'do', 'you', 'have', 'any', 'for', 'on', 'about', 'related', 'with', 'to',
  'in', 'of', 'and', 'or', 'please', 'plz', 'can', 'i', 'get', 'find', 'show', 'me', 'tell', 'us', 'your',
  'does', 'are', 'we', 'our', 'it', 'this', 'that', 'exist', 'exists', 'available', 'currently',
  'category', 'categories', 'subcategory', 'subcategories', 'subject', 'subjects',
  'mcq', 'mcqs', 'question', 'questions',
  'job', 'jobs', 'opening', 'openings', 'vacancy', 'vacancies', 'listing', 'listings',
  'blog', 'blogs', 'article', 'articles', 'post', 'posts',
  // Added for the site-structure ("what's on the disclaimer page") intent
  // — pure interrogative/structural noise, never part of an actual
  // category, job, blog, or section name, so safe to strip everywhere
  // extractSearchTerm is used.
  'which', 'where', 'what', 'section', 'sections', 'page', 'pages', 'cover', 'covers', 'covering', 'talk', 'talks',
]);

// Deliberately simple — no NLP library, no external call, just a stopword
// filter. Good enough for short support-chat questions, and crucially: a
// rough or even empty extraction can never produce a wrong CONFIDENT
// answer, only a broader search or a "here's everything we have" fallback
// — every result still gets checked against real, live data afterward.
export function extractSearchTerm(norm: string): string {
  return norm
    .split(' ')
    .filter((w) => w && !STOPWORDS.has(w))
    .join(' ')
    .trim();
}

// A smaller, separate stopword list just for page-location search terms.
// extractSearchTerm's list strips "job"/"category"/"blog"/"listing" etc.
// because those words are redundant noise for category/job/blog search
// (the intent itself already IS that domain). But page-location search
// needs those exact words preserved — "Job Listings" is a real section
// name, and "which section covers job listings" would extract down to
// nothing usable if "job" and "listings" got stripped too.
const PAGE_STOPWORDS = new Set([
  'is', 'there', 'a', 'an', 'the', 'do', 'you', 'have', 'any', 'for', 'on', 'to', 'in', 'of', 'and', 'or',
  'please', 'plz', 'can', 'i', 'get', 'find', 'show', 'me', 'tell', 'us', 'your', 'does', 'are', 'we', 'our',
  'it', 'this', 'that', 'which', 'where', 'what', 'section', 'sections', 'page', 'pages',
  'cover', 'covers', 'covering', 'talk', 'talks', 'about', 'say', 'says',
]);

export function extractPageSearchTerm(norm: string): string {
  return norm.split(' ').filter((w) => w && !PAGE_STOPWORDS.has(w)).join(' ').trim();
}

export const QUANTITY_PHRASES = [
  'how many', 'count of', 'number of', 'total number of', 'no of', 'no. of', 'total ',
];

export function hasQuantityPhrase(norm: string): boolean {
  return QUANTITY_PHRASES.some((p) => norm.includes(p));
}

import { PORTAL_LINKS_ENABLED } from './siteConfig';

// ── Static answers — one array of phrasing variants per topic ─────────────

const SITE_OVERVIEW_FULL = [
  "TestGenius is a free MCQ practice, learning, and job-listing platform. You can practice quizzes across different categories, read exam-prep articles on the blog, and browse job listings — all completely free.",
  "We're a free platform for MCQ practice, exam-prep articles, and job listings. Browse categories and take practice quizzes, read the blog for study guides, or check out the jobs section — creating a free account also gets you saved history and certificates.",
];
const SITE_OVERVIEW_NOW = [
  "TestGenius is a free exam-preparation website for Pakistan. You can practice MCQs by category and subject (no signup needed), read exam-prep articles on the blog, and browse the latest job listings.",
  "We're a free website for MCQ practice, exam-prep articles, and job listings in Pakistan. Pick a subject to practice instantly, read the blog for study guides, or check the jobs section.",
];
export const SITE_OVERVIEW = PORTAL_LINKS_ENABLED ? SITE_OVERVIEW_FULL : SITE_OVERVIEW_NOW;

const HOW_QUIZZES_WORK_FULL = [
  "MCQs are organized by category and subcategory, each with easy/medium/hard questions. Practice mode is untimed with no certificate — good for learning. Quiz mode is timed (about 90 seconds per question) and gives you a certificate once you pass a subcategory at 60% or higher. You pick the difficulty and number of questions before starting.",
  "There are two modes: Practice (untimed, no certificate, just for learning at your own pace) and Quiz (timed at roughly 90 seconds per question — pass at 60%+ and you get a certificate for that subcategory).",
];
const HOW_QUIZZES_WORK_NOW = [
  "MCQs are organised by category and subject, with easy, medium and hard questions. Open a subject and tap Start Free Practice — you get a mix of questions, see the correct answer instantly, and there is no timer and no signup.",
];
export const HOW_QUIZZES_WORK = PORTAL_LINKS_ENABLED ? HOW_QUIZZES_WORK_FULL : HOW_QUIZZES_WORK_NOW;

const HOW_CERTIFICATES_WORK_FULL = [
  "You earn a certificate by passing a Quiz-mode attempt (not Practice mode) at 60% or higher for that subcategory. Retaking it after you've already passed won't create a duplicate certificate. Signed-in users can see all their certificates in their dashboard.",
];
const HOW_CERTIFICATES_WORK_NOW = [
  "Timed quizzes and certificates aren't available on the site right now. Free practice, exam-prep articles and job listings are open to everyone.",
];
export const HOW_CERTIFICATES_WORK = PORTAL_LINKS_ENABLED ? HOW_CERTIFICATES_WORK_FULL : HOW_CERTIFICATES_WORK_NOW;

export const HOW_JOBS_WORK = [
  "Anyone can browse the job listings, no account needed. When you hit Apply, it opens the employer's own application channel — their site, email, phone, or WhatsApp, whichever they've listed — applications aren't handled on our site directly.",
];

export const HOW_BLOG_COMMENTS_WORK = [
  "Yes — anyone can comment on a blog article with just a name and email. Comments are moderated before they show up publicly.",
];

// General/ambiguous "do I need an account" — kept as the fallback within
// this topic. Split into two more specific variants below (pricing vs.
// sign-up process) so two genuinely different questions ("is it free" vs.
// "how do I sign up") don't read back the exact same paragraph.
const ACCOUNTS_INFO_FULL = [
  "Browsing is open to everyone — no account needed to look around. You'll need a free account (email/password or Google) if you want to actually attempt quizzes or see your history and certificates.",
];
const ACCOUNTS_INFO_NOW = [
  "No account is needed — you can practice MCQs, read articles and browse jobs straight away.",
];
export const ACCOUNTS_INFO = PORTAL_LINKS_ENABLED ? ACCOUNTS_INFO_FULL : ACCOUNTS_INFO_NOW;

const ACCOUNTS_PRICING_FULL = [
  "Everything on TestGenius is completely free — no subscription, no hidden fees, no payment needed for browsing, quizzes, or certificates.",
  "It's 100% free, no payment required anywhere on the site.",
];
const ACCOUNTS_PRICING_NOW = [
  "Everything on TestGenius is completely free — no subscription, no hidden fees, no payment needed.",
  "It's 100% free, no payment required anywhere on the site.",
];
export const ACCOUNTS_PRICING = PORTAL_LINKS_ENABLED ? ACCOUNTS_PRICING_FULL : ACCOUNTS_PRICING_NOW;

const ACCOUNTS_SIGNUP_FULL = [
  "You can sign up with just an email and password, or sign in directly with Google — it's free and takes under a minute.",
  "Creating an account is free — use email/password or Google sign-in, whichever's easier for you.",
];
const ACCOUNTS_SIGNUP_NOW = [
  "You don't need to sign up — practice, articles and job listings are open to everyone without an account.",
];
export const ACCOUNTS_SIGNUP = PORTAL_LINKS_ENABLED ? ACCOUNTS_SIGNUP_FULL : ACCOUNTS_SIGNUP_NOW;

export const CONTENT_MANAGEMENT_BOUNDARY = [
  "Categories, quizzes, blog posts, and job listings are all managed internally by the TestGenius team — there's no self-service way to add or edit them from here. If you'd like to suggest something, reach out at support@testgenius.com.",
];

// Kept deliberately confident, not apologetic — "I don't have access to
// X from here" reads like the system admitting a limitation, when really
// this is just the correct, simple place to point someone: their own
// dashboard. Say where to look, not what's missing.
const PERSONAL_DATA_BOUNDARY_FULL = [
  "You can check all of that in your dashboard under My History or My Certificates once you're signed in.",
  "That's in your dashboard — look under My History or My Certificates once you're signed in.",
];
const PERSONAL_DATA_BOUNDARY_NOW = [
  "Practice sessions aren't saved to a personal account on the site right now, so there's no history or scores to look up.",
];
export const PERSONAL_DATA_BOUNDARY = PORTAL_LINKS_ENABLED ? PERSONAL_DATA_BOUNDARY_FULL : PERSONAL_DATA_BOUNDARY_NOW;

// "Hi who are you" / "who are you" / "what is Geni" — an identity question,
// not a category name. Without this, "who are you" fell all the way through
// to the bare-topic-category catch-all, which tried to match "who" against
// every category name and dumped the entire category list as a "no match"
// reply — confusing for a visitor who was just asking what Geni is.
const IDENTITY_FULL = [
  "I'm Geni 👋 — the TestGenius support assistant. I can help with MCQ categories, quizzes, blog articles, and job listings on the site. What are you looking for?",
  "I'm Geni, TestGenius's assistant — here to help you find categories, quizzes, study articles, and job listings. What can I help with?",
];
const IDENTITY_NOW = [
  "I'm Geni 👋 — the TestGenius assistant. I can help with MCQ categories, practice, blog articles, and job listings on the site. What are you looking for?",
];
export const IDENTITY = PORTAL_LINKS_ENABLED ? IDENTITY_FULL : IDENTITY_NOW;

const GREETING_FULL = [
  "Hey! 👋 I can help with MCQ categories, quizzes, blog articles, and job listings on TestGenius — what are you looking for?",
  "Hi there! Ask me about our categories, how quizzes work, job listings, or anything else about TestGenius.",
];
const GREETING_NOW = [
  "Hey! 👋 I can help with MCQ categories, practice, blog articles, and job listings on TestGenius — what are you looking for?",
];
export const GREETING = PORTAL_LINKS_ENABLED ? GREETING_FULL : GREETING_NOW;

export const CLOSING_REMARK = [
  "You're welcome — good luck!",
  "Anytime! Let me know if you need anything else.",
  "Glad I could help!",
];

export const LATEST_PLACEHOLDER =
  "I can't pull out the single newest post by name just yet — that part's being upgraded. In the meantime, you can see the newest jobs at /jobs and the newest articles at /blog, both sorted with the newest first.";

export const FALLBACK = [
  "I'm not sure about that one specifically — I can help with MCQ categories, quizzes, blog articles, job listings, or general questions about TestGenius. You can also reach our team directly at support@testgenius.com.",
];
