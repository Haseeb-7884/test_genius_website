// ── Master switch: links from this website to the React portal ─────────────
// OFF by default. While off, this website shows NO Sign In / Register /
// Dashboard / Admin / timed-quiz links anywhere, and does not redirect
// /login, /register, /dashboard… to the portal — it is a pure
// "land and practice MCQs" site.
//
// Nothing is deleted: the portal still works on its own URL, and the
// /api/auth/* routes and Google sign-in bridge are untouched. To re-link
// everything, set NEXT_PUBLIC_PORTAL_LINKS_ENABLED=true on the website host
// and redeploy (without cache).
export const PORTAL_LINKS_ENABLED = process.env.NEXT_PUBLIC_PORTAL_LINKS_ENABLED === 'true';

// ── Official social profiles ────────────────────────────────────────────────
// Single place to edit. Used by the footer icons and by the site's structured
// data (Organization "sameAs"), which tells Google these profiles belong to
// testgenius.pk. Add more links here as other channels are created.
export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/share/1DzBM2UJ1R/',
  instagram: 'https://www.instagram.com/testgenius.pk',
};

// The WhatsApp channel people are invited to follow (floating button and category pages).
export const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029Vb9Qu1I5kg7CRDqP2h1i';
