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
