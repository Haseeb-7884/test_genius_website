'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { GraduationCap, LogOut, User, Menu, X, Sun, Moon } from 'lucide-react';
import { createClient } from '../../lib/supabase/client';
import { useTheme } from './ThemeProvider';

// Lightweight auth check, scoped locally to the Navbar. This mirrors what
// AuthContext did in the React app, just without the full middleware/session
// -refresh setup yet — sufficient for a public marketing site's navbar,
// which only needs to know "is someone logged in right now" to show the
// right buttons. The full server-side session setup comes when Login itself
// is migrated.
function useAuthState() {
  const [user, setUser] = useState<{ id: string; name: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
}

const Navbar: React.FC = () => {
  const { user } = useAuthState();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    setMobileMenuOpen(false);
  };

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    if (pathname !== '/') {
      router.push('/');
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 300);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const navLinkCls = 'px-3 py-2 text-sm rounded-lg hover:bg-white/10 transition text-gray-200 hover:text-white';

  // /admin, /dashboard, /login, /register live in the SEPARATE React app,
  // proxied through this same domain — a plain <a> forces a full page
  // navigation across apps, which is correct here. Next.js <Link> is only
  // for routes that live within THIS Next.js app (categories/blog/jobs).
  return (
    <nav className="bg-[#1e3a5f]/95 dark:bg-[#0a0f1e]/95 backdrop-blur-md text-white shadow-lg sticky top-0 z-50 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2 flex-shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-purple-400 to-[#7c3aed] rounded-xl flex items-center justify-center shadow-lg shadow-purple-900/30">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">TestGenius</span>
          </Link>

          <div className="hidden md:flex items-center gap-0.5">
            {!user && (
              <>
                <button onClick={() => scrollTo('about')} className={navLinkCls}>About</button>
                <button onClick={() => scrollTo('contact')} className={navLinkCls}>Contact</button>
              </>
            )}
            <Link href="/categories" className={navLinkCls}>Categories</Link>
            <Link href="/blog" className={navLinkCls}>Blog</Link>
            <Link href="/jobs" className={navLinkCls}>Jobs</Link>
          </div>

          <div className="hidden md:flex items-center gap-2">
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
                <a href="/login" className="px-4 py-2 text-sm rounded-lg hover:bg-white/10 transition">Login</a>
                <a href="/register" className="px-4 py-2 bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] text-sm rounded-lg hover:shadow-lg hover:shadow-purple-900/40 transition font-medium">
                  Register Free
                </a>
              </>
            )}
          </div>

          <div className="flex items-center space-x-2 md:hidden">
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-white/10 transition" aria-label="Toggle theme">
              {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-blue-200" />}
            </button>
            <button className="p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-[#1e3a5f] dark:bg-[#0a0f1e] border-t border-white/10">
          <div className="px-4 py-3 space-y-1">
            {!user && (
              <>
                <button onClick={() => scrollTo('about')} className="block w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">About</button>
                <button onClick={() => scrollTo('contact')} className="block w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">Contact</button>
              </>
            )}
            <Link href="/categories" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">Categories</Link>
            <Link href="/blog" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">Blog</Link>
            <Link href="/jobs" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-white/10 text-sm text-gray-200">Jobs</Link>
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
                <a href="/login" className="block px-3 py-2 rounded-lg hover:bg-white/10 text-white text-sm" onClick={() => setMobileMenuOpen(false)}>Login</a>
                <a href="/register" className="block px-3 py-2 bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] rounded-lg text-white text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>Register Free</a>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;