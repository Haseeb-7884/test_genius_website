import type { Metadata } from 'next';
import { fetchHomePageData } from '../lib/data';

// This page fetched 7 separate Supabase queries fresh on EVERY visitor
// request with no caching at all — that's what an SEO/performance audit
// flagged as a ~3.4s load time. This page has no cookies()/searchParams
// dependency, so a plain time-based revalidate is enough: Next.js renders
// it once, serves that same HTML to everyone for up to 5 minutes, then
// quietly re-renders in the background on the next request after that
// window — visitors never wait on a live database round-trip. 300s (5 min)
// balances "stats/latest content feels reasonably fresh" against "don't
// hit the database on every single page view."
export const revalidate = 300;
import Hero from '../components/home/Hero';
// Stats section is temporarily hidden (not removed) — request was to not
// show platform stats on the homepage for now. Component is untouched;
// uncomment the import and the <Stats /> render call below to bring it back.
// import Stats from '../components/home/Stats';
import QuickNav from '../components/home/QuickNav';
import Categories from '../components/home/Categories';
import LatestMCQs from '../components/home/LatestMCQs';
import HowItWorks from '../components/home/HowItWorks';
import LatestArticles from '../components/home/LatestArticles';
import LatestJobs from '../components/home/LatestJobs';
import WhyTestGenius from '../components/home/WhyTestGenius';
import GeniPromo from '../components/home/GeniPromo';
import About from '../components/home/About';
import Testimonials from '../components/home/Testimonials';
import OurProducts from '../components/home/OurProducts';
import ContactSection from '../components/home/ContactForm';
import CTA from '../components/home/CTA';
import FollowFacebook from '../components/home/FollowFacebook';

// Page-specific SEO — this is what actually shows up in Google search
// results and social share previews for the homepage specifically.
//
// title uses `absolute` deliberately: layout.tsx's root metadata sets
// title.template = '%s | TestGenius', and a plain string here would get
// that template applied on top — rendering as "...MCQ Practice |
// TestGenius", stacking the brand name twice in the actual <title> tag.
// `absolute` opts this one page out of the template.
//
// Copy also now matches the actual positioning established across the
// rest of the homepage (Hero, section content) — NTS/CSS/university
// admissions for a Pakistani audience — instead of the previous generic
// "master any subject" phrasing, which didn't reflect what's on the page
// or what people are actually searching for.
export const metadata: Metadata = {
  title: { absolute: 'TestGenius — Free NTS, CSS & University Admission MCQ Practice' },
  // Kept to 146 characters — Google truncates meta descriptions around
  // 155-160 characters (varies by pixel width), and the previous version
  // (159 chars) was right at the edge of getting cut off mid-sentence in
  // search results.
  description: 'Practice thousands of verified MCQs for NTS, CSS, and university admissions in Pakistan. Instant answers, no signup needed — 100% free.',
  alternates: { canonical: '/' },
  openGraph: {
    title: "TestGenius — Pakistan's Free MCQ Practice Platform",
    description: 'Practice verified MCQs for NTS, CSS, and university admissions. Instant answers, no signup needed.',
    url: '/',
    type: 'website',
    // Explicit here (not just relying on layout.tsx's default) since this
    // is the page most likely to actually get shared — no risk of the
    // metadata-merge behavior between layout and page silently dropping it.
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'TestGenius — Free MCQ Practice for Pakistan' }],
  },
  twitter: {
    title: "TestGenius — Pakistan's Free MCQ Practice Platform",
    description: 'Practice verified MCQs for NTS, CSS, and university admissions — free forever.',
    images: ['/og-image.png'],
  },
};

// This IS the whole point of the migration: this page's data is fetched
// on the server, BEFORE any HTML reaches the browser. Google's crawler
// (and every other crawler) sees fully-populated content immediately —
// no waiting on client-side JavaScript to fetch and render it.
// ── TEMPORARY engagement numbers (homepage only) ────────────────────────────
// Per Usman: for now, show larger, static "we're established" numbers for
// students/certificates/pass-rate instead of the real (currently much
// smaller) current counts — the goal is a new visitor's first impression,
// not a live dashboard. MCQ count is the one exception: that one stays 100%
// real everywhere, since it's the actual thing being sold ("verified MCQs")
// and it's already a genuinely large, credible number on its own.
//
// This only touches what's passed to Hero/About below — fetchHomePageData()
// itself is untouched, so every other real number (categories, latest
// jobs/blogs/questions, MCQ counts everywhere else) is completely
// unaffected. To revert to fully live numbers later, delete this block and
// pass data.usersCount / data.certificatesCount / data.avgPassRate directly
// again, same as before.
const STATIC_HOMEPAGE_STATS = {
  usersCount: 1500,
  certificatesCount: 500,
  avgPassRate: 60,
};

export default async function HomePage() {
  const data = await fetchHomePageData();

  return (
    <>
      <Hero usersCount={STATIC_HOMEPAGE_STATS.usersCount} totalMCQs={data.totalMCQs} />
      {/* <Stats
        totalMCQs={data.totalMCQs}
        usersCount={data.usersCount}
        certificatesCount={data.certificatesCount}
        avgPassRate={data.avgPassRate}
      /> */}
      <QuickNav />
      <Categories categoryTree={data.categoryTree} poolStats={data.poolStats} />
      <LatestMCQs questions={data.latestQuestions} />
      <HowItWorks />
      <LatestArticles blogs={data.latestBlogs} />
      <LatestJobs jobs={data.latestJobs} />
      <WhyTestGenius totalMCQs={data.totalMCQs} />
      <GeniPromo />
      <About
        totalMCQs={data.totalMCQs}
        usersCount={STATIC_HOMEPAGE_STATS.usersCount}
        certificatesCount={STATIC_HOMEPAGE_STATS.certificatesCount}
        avgPassRate={STATIC_HOMEPAGE_STATS.avgPassRate}
      />
      <Testimonials />
      <OurProducts />
      <ContactSection />
      <FollowFacebook />
      <CTA />
    </>
  );
}