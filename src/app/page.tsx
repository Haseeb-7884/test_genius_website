import type { Metadata } from 'next';
import { cache } from 'react';
import { fetchHomePageData } from '../lib/data';

// One data fetch per render, shared by the page and its metadata (so the meta description always
// carries the same live MCQ count as the homepage Hero).
const getHomeData = cache(fetchHomePageData);

// This page fetched 7 separate Supabase queries fresh on EVERY visitor
// request with no caching at all — that's what an SEO/performance audit
// flagged as a ~3.4s load time. This page has no cookies()/searchParams
// dependency, so a plain time-based revalidate is enough: Next.js renders
// it once, serves that same HTML to everyone for up to 5 minutes, then
// quietly re-renders in the background on the next request after that
// window — visitors never wait on a live database round-trip. 300s (5 min)
// balances "stats/latest content feels reasonably fresh" against "don't
// hit the database on every single page view."
export const revalidate = 60;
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
import ContactSection from '../components/home/ContactForm';
import { getSiteSettings } from '../lib/siteSettings';
// The old "Ready to test your knowledge?" banner is replaced by the newsletter section.
// import CTA from '../components/home/CTA';
import NewsletterSection from '../components/home/NewsletterSection';
import ConnectSection from '../components/home/ConnectSection';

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
export async function generateMetadata(): Promise<Metadata> {
  const { totalMCQs } = await getHomeData();
  // Live count, rounded down the same way the Hero shows it; falls back to wording without a number.
  const lead = totalMCQs > 0 ? `Practice ${totalMCQs.toLocaleString('en-US')}+ verified MCQs` : 'Practice verified MCQs';
  return {
  title: { absolute: 'TestGenius - Free FPSC, PPSC, NTS, CSS & Admission MCQs' },
  // About 150 characters — Google truncates meta descriptions around
  // 155-160 characters (varies by pixel width), and the previous version
  // (159 chars) was right at the edge of getting cut off mid-sentence in
  // search results.
  // 150 characters with a 6-digit count (152 once it reaches 7 digits), under the ~155 limit. Wording approved by the client (Dec 2026).
  description: `${lead} with explanations for FPSC, PPSC, NTS, CSS and other university admissions across Pakistan. Plus exam guides and jobs.`,
  alternates: { canonical: '/' },
  openGraph: {
    title: "TestGenius - Pakistan's Free MCQ Practice Platform",
    description: 'Free MCQ practice, exam-prep articles and the latest jobs in Pakistan. No signup needed.',
    url: '/',
    type: 'website',
    // Explicit here (not just relying on layout.tsx's default) since this
    // is the page most likely to actually get shared — no risk of the
    // metadata-merge behavior between layout and page silently dropping it.
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'TestGenius - Free MCQ Practice for Pakistan' }],
  },
  twitter: {
    title: "TestGenius - Pakistan's Free MCQ Practice Platform",
    description: 'Practice verified MCQs with explanations for FPSC, PPSC, NTS, CSS and other university admissions across Pakistan, free.',
    images: ['/og-image.png'],
  },
  };
}

// This IS the whole point of the migration: this page's data is fetched
// on the server, BEFORE any HTML reaches the browser. Google's crawler
// (and every other crawler) sees fully-populated content immediately —
// no waiting on client-side JavaScript to fetch and render it.
export default async function HomePage() {
  const st = await getSiteSettings();
  const data = await getHomeData();

  return (
    <>
      <Hero totalMCQs={data.totalMCQs} />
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
        categoryCount={data.categoryTree.length}
        subjectCount={data.poolStats.length}
      />
      {/* Testimonials removed: the quotes were sample text, not real reviews.
          Add this back only with genuine user feedback. */}
      {/* <Testimonials /> */}
      {/* Between About and Contact, as a raised card on a plain background, so it is hard to miss. */}
      <NewsletterSection />
      <ContactSection email={st.contact_email} phone={st.contact_phone} whatsappNumber={st.whatsapp_number} />
      <ConnectSection phone={st.contact_phone} whatsappNumber={st.whatsapp_number} />
    </>
  );
}