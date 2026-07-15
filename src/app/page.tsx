import type { Metadata } from 'next';
import { fetchHomePageData } from '../lib/data';
import Hero from '../components/home/Hero';
import Stats from '../components/home/Stats';
import Categories from '../components/home/Categories';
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
  description: 'Take dynamic MCQ quizzes created by experts, track your progress in real-time, and earn verified certificates. Browse categories, read expert articles, and find jobs — free to join.',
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
      <Hero usersCount={data.usersCount} />
      <Stats
        totalMCQs={data.totalMCQs}
        usersCount={data.usersCount}
        certificatesCount={data.certificatesCount}
        avgPassRate={data.avgPassRate}
      />
      <Categories categoryTree={data.categoryTree} poolStats={data.poolStats} />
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