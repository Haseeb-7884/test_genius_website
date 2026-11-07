import type { Metadata } from 'next';
import { Mail, Phone } from 'lucide-react';
import { ldJson, breadcrumbLd, SITE_URL } from '../../lib/structuredData';
import { getSiteSettings } from '../../lib/siteSettings';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact the TestGenius team for corrections, content suggestions, job listing queries or general support.',
  alternates: { canonical: '/contact' },
  openGraph: { title: 'Contact TestGenius', url: '/contact', type: 'website' },
};

const p = 'text-gray-600 dark:text-gray-300 leading-relaxed mb-4';
const link = 'text-[#7c3aed] hover:underline font-medium';

export const revalidate = 300;

export default async function ContactPage() {
  const st = await getSiteSettings();
  const ld = [
    { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact TestGenius', url: `${SITE_URL}/contact` },
    breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <div className="bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#1a1040] py-14 px-4 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-2">Contact Us</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">We reply within 24 hours.</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <p className={p}>
          Found an error, want to suggest a topic, or have a question about a job listing? Write to us:
        </p>
        <p className={p}>
          <Mail className="inline w-4 h-4 mr-1 text-[#7c3aed]" />
          <a href={`mailto:${st.contact_email}`} className={link}>{st.contact_email}</a>
        </p>
        <p className={p}>
          <Phone className="inline w-4 h-4 mr-1 text-[#7c3aed]" />
          WhatsApp / phone: <a href={`https://wa.me/${st.whatsapp_number}`} className={link} rel="noopener noreferrer" target="_blank">{st.contact_phone}</a>
        </p>
        <p className={p}>
          You can also reach us on{' '}
          {[['Facebook', st.facebook_url], ['Instagram', st.instagram_url], ['LinkedIn', st.linkedin_url], ['YouTube', st.youtube_url]]
            .filter(([, url]) => url)
            .map(([name, url], i, arr) => (
              <span key={name}>
                <a href={url} className={link} rel="noopener noreferrer" target="_blank">{name}</a>
                {i < arr.length - 2 ? ', ' : i === arr.length - 2 ? ' or ' : ''}
              </span>
            ))}.
        </p>
      </div>
    </>
  );
}
