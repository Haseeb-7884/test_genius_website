import { unstable_cache } from 'next/cache';
import { createClient } from './supabase/public';

// Site Settings the admin edits in the portal (Admin → Site Settings).
// Stored in the small `site_settings` table. Any key left empty falls back to
// the built-in default below, so the site always renders — also before the
// migration has been run.
export interface SiteSettings {
  site_title: string;
  site_tagline: string;
  contact_email: string;
  contact_phone: string;
  whatsapp_number: string;   // digits only, e.g. 923004439221
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  youtube_url: string;
  announcement_text: string;
  announcement_link: string;
  legal_privacy_html: string;
  legal_terms_html: string;
  legal_disclaimer_html: string;
}

export const SETTING_DEFAULTS: SiteSettings = {
  site_title: 'TestGenius',
  site_tagline: 'Free MCQ Learning Platform for Pakistan',
  contact_email: 'support@testgenius.pk',
  contact_phone: '+92 300 4439221',
  whatsapp_number: '923004439221',
  facebook_url: 'https://www.facebook.com/share/1DzBM2UJ1R/',
  instagram_url: 'https://www.instagram.com/testgenius.pk',
  linkedin_url: '',
  youtube_url: '',
  announcement_text: '',
  announcement_link: '',
  legal_privacy_html: '',
  legal_terms_html: '',
  legal_disclaimer_html: '',
};

async function loadUncached(): Promise<SiteSettings> {
  const merged: SiteSettings = { ...SETTING_DEFAULTS };
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('site_settings').select('key, value');
    if (error || !data) return merged;
    for (const row of data as { key: string; value: string }[]) {
      if (row.key in merged && typeof row.value === 'string' && row.value.trim() !== '') {
        (merged as unknown as Record<string, string>)[row.key] = row.value.trim();
      }
    }
  } catch { /* fall back to defaults */ }
  return merged;
}

export const getSiteSettings = unstable_cache(loadUncached, ['site-settings'], { revalidate: 300, tags: ['settings'] });

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
