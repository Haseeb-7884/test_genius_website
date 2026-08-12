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
import Stats from '../components/home/Stats';
import Categories from '../components/home/Categories';
import LatestMCQs from '../components/home/LatestMCQs';
import HowItWorks from '../components/home/HowItWorks';
import LatestArticles from '../components/home/LatestArticles';
import LatestJobs from '../components/home/LatestJobs';
import WhyTestGenius from '../components/home/WhyTestGenius';
import About from '../components/home/About';
import Testimonials from '../components/home/Testimonials';
import ContactSection from '../components/home/ContactForm';
import CTA from '../components/home/CTA';

// Page-specific SEO — this is what actually shows up in Google search
// results and social share previews for the homepage specifically.
export const metadata: Metadata = {
  title: 'TestGenius — Master Any Subject with Free MCQ Practice',
  description: 'Practice MCQ quizzes, track your progress, and earn verified certificates. Browse expert articles and job listings — free to join TestGenius.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'TestGenius — Free MCQ Learning Platform',
    description: 'Practice quizzes, track progress, earn certificates. Join thousands of learners.',
    url: '/',
  },
};

// This IS the whole point of the migration: this page's data is fetched
// on the server, BEFORE any HTML reaches the browser. Google's crawler
// (and every other crawler) sees fully-populated content immediately —
// no waiting on client-side JavaScript to fetch and render it.
export default async function HomePage() {
  const data = await fetchHomePageData();

  return (
    <>
      <Hero
        usersCount={data.usersCount}
        totalMCQs={data.totalMCQs}
        certificatesCount={data.certificatesCount}
        avgPassRate={data.avgPassRate}
      />
      <Stats
        totalMCQs={data.totalMCQs}
        usersCount={data.usersCount}
        certificatesCount={data.certificatesCount}
        avgPassRate={data.avgPassRate}
      />
      <Categories categoryTree={data.categoryTree} poolStats={data.poolStats} />
      <LatestMCQs questions={data.latestQuestions} />
      <HowItWorks />
      <LatestArticles blogs={data.latestBlogs} />
      <LatestJobs jobs={data.latestJobs} />
      <WhyTestGenius />
      <About
        totalMCQs={data.totalMCQs}
        usersCount={data.usersCount}
        certificatesCount={data.certificatesCount}
        avgPassRate={data.avgPassRate}
      />
      <Testimonials />
      <ContactSection />
      <CTA />
    </>
  );
}