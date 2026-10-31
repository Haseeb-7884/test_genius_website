// Image used when a page is shared (WhatsApp, Facebook, X, LinkedIn…).
//
// Cloudinary originals are often several MB — WhatsApp skips the preview image when
// it is heavier than roughly 300 KB (Facebook/LinkedIn are more forgiving). This asks
// Cloudinary for a light JPEG (~100 KB) that fits inside 800x420 (never cropped, so
// no text is cut off). Other image hosts and the
// fallback site image are used as they are.
const SITE = 'https://testgenius.pk';
export const DEFAULT_SHARE_IMAGE = `${SITE}/og-image.png`;

export function shareImageUrl(url?: string | null): string {
  if (!url) return DEFAULT_SHARE_IMAGE;
  if (/^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(url)) {
    // Already has a transformation step? Replace it, otherwise insert ours.
    const m = /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/.exec(url)!;
    const rest = m[2].replace(/^(?:[a-z]{1,3}_[^/]+\/)+/, '');
    return `${m[1]}c_fit,w_800,h_420,f_jpg,q_auto:eco/${rest}`;
  }
  return url;
}

export function shareMetadata(opts: { title: string; description: string; path: string; image?: string | null; type?: 'article' | 'website' }) {
  const img = shareImageUrl(opts.image);
  return {
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: `${SITE}${opts.path}`,
      siteName: 'TestGenius',
      type: opts.type || 'website',
      locale: 'en_PK',
      images: [{ url: img, alt: opts.title }],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title: opts.title,
      description: opts.description,
      images: [img],
    },
  };
}
