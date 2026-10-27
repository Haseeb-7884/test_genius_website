import { SOCIAL_LINKS } from '../../lib/siteConfig';

// Slim "follow us" strip — one row on desktop, compact stack on mobile, so it
// adds visibility for the Facebook page without lengthening the home page.
export default function FollowFacebook() {
  return (
    <section className="px-4 py-6 bg-gray-50 dark:bg-[#0f172a]">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center gap-4 sm:gap-6 rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1e293b] px-5 py-4 shadow-sm">
        <div className="flex items-center gap-4 flex-1 min-w-0 text-center sm:text-left flex-col sm:flex-row">
          <div className="w-12 h-12 rounded-full bg-[#1877F2] flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-900/20">
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white" aria-hidden="true">
              <path d="M13.5 21v-7.5h2.5l.5-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21h3z" />
            </svg>
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-[#1e3a5f] dark:text-white leading-snug">Follow us on Facebook & Instagram for more updates</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Daily MCQs, new job alerts and exam tips — straight to your feed.</p>
          </div>
        </div>
        <div className="flex flex-shrink-0 gap-2.5">
          <a
            href={SOCIAL_LINKS.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#1468d8] text-white text-sm font-semibold transition shadow-md shadow-blue-900/20 active:scale-[0.98]"
          >
            Facebook
          </a>
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] hover:opacity-90 text-white text-sm font-semibold transition shadow-md shadow-pink-900/20 active:scale-[0.98]"
          >
            Instagram
          </a>
        </div>
      </div>
    </section>
  );
}
