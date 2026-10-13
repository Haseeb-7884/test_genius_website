import { ArrowRight, Sparkles } from 'lucide-react';
import PortalLink from '../layout/PortalLink';
import { PORTAL_LINKS_ENABLED } from '../../lib/siteConfig';

export default function CTA() {
  return (
    <section className="relative py-20 px-4 bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] overflow-hidden">
      {/* Clean two-color brand gradient (no muddy middle stop) — the glow
          blobs alone give it depth without desaturating the color. */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/[0.05] rounded-full blur-3xl -translate-y-1/3 translate-x-1/4 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-white/[0.05] rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center relative">
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white/10 text-white rounded-full text-sm font-medium mb-5">
          <Sparkles className="w-3.5 h-3.5" /> {PORTAL_LINKS_ENABLED ? 'Join in under a minute' : 'No signup needed'}
        </span>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to test your knowledge?</h2>
        <p className="text-lg text-white/80 mb-9 max-w-xl mx-auto">
          {PORTAL_LINKS_ENABLED
            ? 'Join TestGenius today and start your learning journey — completely free.'
            : 'Pick a subject and start practicing MCQs right now — completely free.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {PORTAL_LINKS_ENABLED ? (
            <>
              {/* /register and /login live in the separate React app */}
              <PortalLink
                href="/register"
                className="group px-8 py-3.5 bg-white text-[#1e3a5f] rounded-xl hover:bg-gray-100 hover:scale-[1.03] active:scale-[0.98] transition-all font-semibold shadow-lg shadow-black/10 flex items-center justify-center gap-2"
              >
                Register Now — It&apos;s Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </PortalLink>
              <PortalLink
                href="/login"
                className="px-8 py-3.5 border-2 border-white/70 text-white rounded-xl hover:bg-white hover:text-[#1e3a5f] hover:border-white transition font-semibold"
              >
                Sign In
              </PortalLink>
            </>
          ) : (
            <a
              href="#categories"
              className="group px-8 py-3.5 bg-white text-[#1e3a5f] rounded-xl hover:bg-gray-100 hover:scale-[1.03] active:scale-[0.98] transition-all font-semibold shadow-lg shadow-black/10 flex items-center justify-center gap-2"
            >
              Start Practicing
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
