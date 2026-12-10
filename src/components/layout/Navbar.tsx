'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';
import { GraduationCap, LogOut, User, Menu, X, Sun, Moon, ChevronDown, FileText, Shield, AlertTriangle, Search } from 'lucide-react';
import SiteSearch from '../search/SiteSearch';
import { useTheme } from './ThemeProvider';
import PortalLink from './PortalLink';
import { PORTAL_LINKS_ENABLED } from '../../lib/siteConfig';

const legalLinks = [
  { name: 'Terms & Conditions', href: '/terms', icon: FileText },
  { name: 'Privacy Policy', href: '/privacy', icon: Shield },
  { name: 'Disclaimer', href: '/disclaimer', icon: AlertTriangle },
];

function useAuthState() {
  const [user, setUser] = useState<{ id: string; name: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Delinked from the portal: no session lookup, so no "Dashboard" /
    // "Admin Panel" / "Logout" links ever appear (see lib/siteConfig.ts).
    if (!PORTAL_LINKS_ENABLED) { setLoading(false); return; }

    // The database library is loaded only here (portal links on), so it is not in every page's download.
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    import('../../lib/supabase/client').then(({ createClient }) => {
      if (cancelled) return;
      const supabase = createClient();
      const loadUser = async () => {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          const { data: profile } = await supabase.from('users').select('name, role').eq('id', authUser.id).maybeSingle();
          setUser(profile ? { id: authUser.id, name: profile.name, role: profile.role } : null);
        } else {
          setUser(null);
        }
        setLoading(false);
      };
      loadUser();
      const { data: { subscription } } = supabase.auth.onAuthStateChange(() => loadUser());
      unsubscribe = () => subscription.unsubscribe();
    });
    return () => { cancelled = true; unsubscribe?.(); };
  }, []);

  return { user, loading };
}

const Navbar: React.FC = () => {
  const { user } = useAuthState();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const legalRef = useRef<HTMLDivElement>(null);
  const { isDark, toggleTheme } = useTheme();
  // Goes through the Lenis instance (globally available via root:true on
  // SmoothScroll) instead of native scrollIntoView, so this doesn't fight
  // Lenis's own scroll animation and produce janky double-scrolling.
  // Falls back to native scrollIntoView if Lenis isn't mounted (e.g.
  // prefers-reduced-motion is on).
  const lenis = useLenis();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (legalRef.current && !legalRef.current.contains(e.target as Node)) setLegalOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    const { createClient } = await import('../../lib/supabase/client');
    await createClient().auth.signOut();
    router.push('/');
    setMobileMenuOpen(false);
  };

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const jump = () => {
      if (lenis) lenis.scrollTo(`#${id}`, { offset: -80 });
      else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };
    if (pathname !== '/') {
      router.push('/');
      setTimeout(jump, 300);
      return;
    }
    jump();
  };

  const navLinkCls = 'px-3 py-2 text-sm rounded-lg hover:bg-white/10 transition text-gray-200 hover:text-white';

  return (
    <nav className="bg-[#1e3a5f]/95 dark:bg-[#0a0f1e]/95 backdrop-blur-md text-white shadow-lg sticky top-0 z-50 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link prefetch={false} href="/" className="flex items-center space-x-2 flex-shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-purple-400 to-[#7c3aed] rounded-xl flex items-center justify-center shadow-lg shadow-purple-900/30">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">TestGenius</span>
          </Link>

          <div className="hidden md:flex items-center gap-0.5">
            {!user && (
              <>
                <Link prefetch={false} href="/about" className={navLinkCls}>About</Link>
                <Link prefetch={false} href="/contact" className={navLinkCls}>Contact</Link>
              </>
            )}
            <Link prefetch={false} href="/categories" className={navLinkCls}>Categories</Link>
            <Link prefetch={false} href="/blog" className={navLinkCls}>Blog</Link>
            <Link prefetch={false} href="/jobs" className={navLinkCls}>Jobs</Link>

            <div className="relative" ref={legalRef}>
              <button onClick={() => setLegalOpen((o) => !o)} className={`flex items-center gap-1 ${navLinkCls}`}>
                Legal <ChevronDown className={`w-3.5 h-3.5 transition-transform ${legalOpen ? 'rotate-180' : ''}`} />
              </button>
              {legalOpen && (
                <div className="absolute top-full left-0 mt-2 w-52 bg-white dark:bg-[#111d35] rounded-xl shadow-xl border border-gray-100 dark:border-white/10 py-1.5 overflow-hidden z-50">
                  {legalLinks.map((item) => (
                    <Link prefetch={false}
                      key={item.href}
                      href={item.href}
                      onClick={() => setLegalOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5 transition"
                    >
                      <item.icon className="w-4 h-4 text-[#7c3aed] flex-shrink-0" />
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <SiteSearch variant="nav" className="hidden lg:block w-48 xl:w-64" />
            <button type="button" onClick={() => setSearchOpen((o) => !o)} className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition cursor-pointer" aria-label="Search"><Search className="w-5 h-5" /></button>
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-white/10 transition" aria-label="Toggle theme">
              {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-blue-200" />}
            </button>

            {user ? (
              <>
                <span className="text-sm text-gray-300 hidden lg:inline">Hi, {user.name.split(' ')[0]}</span>
                <a href={user.role === 'admin' ? '/admin' : '/dashboard'}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-white/10 transition text-sm">
                  <User className="w-4 h-4" />
                  {user.role === 'admin' ? 'Admin Panel' : 'Dashboard'}
                </a>
                <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-white/10 transition text-sm">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <PortalLink href="/login" className="px-4 py-2 text-sm rounded-full border border-white/25 hover:bg-white/10 transition">Sign In</PortalLink>
                <PortalLink href="/register" className="px-4 py-2 bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] text-sm rounded-full hover:shadow-lg hover:shadow-purple-900/40 transition font-medium">
                  Register Free
                </PortalLink>
              </>
            )}
          </div>

          <div className="flex items-center space-x-2 md:hidden">
            <button type="button" onClick={() => { setSearchOpen((o) => !o); setMobileMenuOpen(false); }} className="p-2 rounded-lg hover:bg-white/10 transition" aria-label="Search"><Search className="w-5 h-5" /></button>
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-white/10 transition" aria-label="Toggle theme">
              {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-blue-200" />}
            </button>
            <button className="p-2" onClick={() => { setMobileMenuOpen(!mobileMenuOpen); setSearchOpen(false); }} aria-label="Toggle menu">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="lg:hidden bg-[#1e3a5f] dark:bg-[#0a0f1e] border-t border-white/10 shadow-xl">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-2">
            <SiteSearch variant="nav" panel autoFocus className="flex-1 min-w-0" onDone={() => setSearchOpen(false)} />
            <button type="button" onClick={() => setSearchOpen(false)} className="p-2 rounded-lg hover:bg-white/10 transition flex-shrink-0" aria-label="Close search"><X className="w-5 h-5" /></button>
          </div>
        </div>
      )}

      {mobileMenuOpen && (
        <div className="md:hidden bg-[#1e3a5f] dark:bg-[#0a0f1e] border-t border-white/10">
          <div className="px-4 py-3 space-y-1">
            {!user && (
              <>
                <Link prefetch={false} href="/about" onClick={() => setMobileMenuOpen(false)} className="block w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">About</Link>
                <Link prefetch={false} href="/contact" onClick={() => setMobileMenuOpen(false)} className="block w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">Contact</Link>
              </>
            )}
            <Link prefetch={false} href="/categories" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">Categories</Link>
            <Link prefetch={false} href="/blog" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">Blog</Link>
            <Link prefetch={false} href="/jobs" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">Jobs</Link>

            <p className="px-3 pt-2 text-xs text-gray-400 uppercase tracking-wide">Legal</p>
            {legalLinks.map((item) => (
              <Link prefetch={false} key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">
                <item.icon className="w-4 h-4" /> {item.name}
              </Link>
            ))}

            <hr className="border-white/10 my-2" />
            {user ? (
              <>
                <p className="text-sm text-gray-300 px-3 py-1">Hello, {user.name}</p>
                <a href={user.role === 'admin' ? '/admin' : '/dashboard'} className="block px-3 py-2 rounded-lg hover:bg-white/10 text-white text-sm" onClick={() => setMobileMenuOpen(false)}>
                  {user.role === 'admin' ? 'Admin Panel' : 'Dashboard'}
                </a>
                <button onClick={handleLogout} className="block w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-white text-sm">Logout</button>
              </>
            ) : (
              <>
                <PortalLink href="/login" className="block px-3 py-2 rounded-full border border-white/25 hover:bg-white/10 text-white text-sm text-center" onClick={() => setMobileMenuOpen(false)}>Sign In</PortalLink>
                <PortalLink href="/register" className="block px-3 py-2 mt-1.5 bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] rounded-full text-white text-sm font-medium text-center" onClick={() => setMobileMenuOpen(false)}>Register Free</PortalLink>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;  