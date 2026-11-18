import type { Metadata } from 'next';
import Link from 'next/link';
import { FileWarning, Lightbulb, Briefcase, LifeBuoy } from 'lucide-react';
import ContactSection from '../../components/home/ContactForm';
import { ldJson, breadcrumbLd, SITE_URL } from '../../lib/structuredData';
import { getSiteSettings } from '../../lib/siteSettings';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact the TestGenius team for corrections, content suggestions, job listing queries or general support.',
  alternates: { canonical: '/contact' },
  openGraph: { title: 'Contact TestGenius', url: '/contact', type: 'website' },
};

const reasons = [
  { icon: FileWarning, title: 'Report a mistake', text: 'Wrong answer, typo or outdated date? Tell us the page and we will check it.' },
  { icon: Lightbulb, title: 'Suggest a topic', text: 'Want a subject, exam or article covered? We read every suggestion.' },
  { icon: Briefcase, title: 'Job listing queries', text: 'Questions about a job post, or want an opening listed? Send the details.' },
  { icon: LifeBuoy, title: 'General support', text: 'Trouble using the site or anything else? We are happy to help.' },
];

export const revalidate = 86400;

export default async function ContactPage() {
  const st = await getSiteSettings();
  const ld = [
    { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact TestGenius', url: `${SITE_URL}/contact` },
    breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
  ];
  const socials = [['Facebook', st.facebook_url], ['Instagram', st.instagram_url], ['LinkedIn', st.linkedin_url], ['YouTube', st.youtube_url]].filter(([, u]) => u);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />

      <div className="relative overflow-hidden bg-gradient-to-br from-[#1e3a5f] via-[#2b2f77] to-[#7c3aed] text-white">
        <div className="absolute -top-24 -right-16 w-96 h-96 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-20 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/15 text-sm font-medium mb-5">We reply within 24 hours</span>
          <h1 className="text-3xl md:text-5xl font-bold mb-4">Get in touch</h1>
          <p className="max-w-2xl mx-auto text-purple-100 text-base md:text-lg">
            Questions, corrections or ideas for TestGenius? Pick the way that suits you below.
          </p>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="text-xl md:text-2xl font-bold text-center text-[#1e3a5f] dark:text-white mb-8">How can we help?</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {reasons.map((r) => (
            <div key={r.title} className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-6">
              <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center mb-3">
                <r.icon className="w-5 h-5 text-[#7c3aed]" />
              </div>
              <h3 className="font-semibold text-[#1e3a5f] dark:text-white mb-1.5">{r.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      <ContactSection email={st.contact_email} phone={st.contact_phone} whatsappNumber={st.whatsapp_number} />

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10 text-center">
        {socials.length > 0 && (
          <p className="text-gray-600 dark:text-gray-300 mb-3">
            Follow us on{' '}
            {socials.map(([name, url], i) => (
              <span key={name}>
                <a href={url} className="text-[#7c3aed] hover:underline font-medium" rel="noopener noreferrer" target="_blank">{name}</a>
                {i < socials.length - 2 ? ', ' : i === socials.length - 2 ? ' or ' : ''}
              </span>
            ))}.
          </p>
        )}
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Before writing, you may find your answer in our <Link prefetch={false} href="/about" className="text-[#7c3aed] hover:underline">About page</Link> or{' '}
          <Link prefetch={false} href="/editorial-policy" className="text-[#7c3aed] hover:underline">Editorial Policy</Link>.
        </p>
      </section>
    </>
  );
}
