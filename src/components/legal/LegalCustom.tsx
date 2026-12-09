import type { ReactNode } from 'react';
import { sanitizeHtml } from '../../lib/sanitizeHtml';
import { parseLegalHtml } from '../../lib/legalParse';
import LegalLayout, { LegalHero, type LegalSection } from './LegalLayout';

// Legal text that was saved in the portal, shown with the same layout as the built-in pages.
// If the text has no recognisable headings it is shown as one block under the same hero.
export default function LegalCustom({ html, icon, title, subtitle, updated, defaultIntro, whatsapp, firstSections = [] }: {
  html: string; icon: ReactNode; title: string; subtitle: string; updated: string; defaultIntro: ReactNode; whatsapp?: string;
  /** Built-in sections that must always appear first, even when the page text comes from the portal. */
  firstSections?: LegalSection[];
}) {
  const clean = sanitizeHtml(html);
  const parsed = parseLegalHtml(clean);
  if (!parsed) {
    return (
      <>
        <LegalHero icon={icon} title={title} subtitle={subtitle} updated={updated} />
        <div className="max-w-7xl mx-auto px-4 py-12 tg-legal" dangerouslySetInnerHTML={{ __html: clean }} />
      </>
    );
  }
  return (
    <LegalLayout
      icon={icon}
      title={title}
      subtitle={subtitle}
      updated={updated}
      whatsapp={whatsapp}
      intro={parsed.intro ? <div className="tg-legal" dangerouslySetInnerHTML={{ __html: parsed.intro }} /> : defaultIntro}
      // A saved "Contact" section is dropped: the page already ends with the contact card (email, WhatsApp, contact page).
      sections={[
        ...firstSections,
        ...parsed.sections
          .filter((s) => !/^contact(\s+us)?$/i.test(s.title) && !firstSections.some((f) => f.id === s.id))
          .map((s) => ({ id: s.id, title: s.title, body: <div className="tg-legal text-[15px]" dangerouslySetInnerHTML={{ __html: s.html }} /> })),
      ]}
    />
  );
}
