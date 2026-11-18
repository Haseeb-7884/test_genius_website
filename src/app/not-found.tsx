import Link from 'next/link';
import { Home, Search, GraduationCap } from 'lucide-react';

// Next.js renders this automatically for any unmatched route, and whenever
// notFound() is called (e.g. a blog/job slug that doesn't exist). Replaces
// the framework's default unstyled 404 with something on-brand that gives
// the visitor a real way out instead of a dead end.
export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-900/20">
          <GraduationCap className="w-8 h-8 text-white" />
        </div>
        <p className="text-6xl font-bold text-[#7c3aed] mb-2">404</p>
        <h1 className="text-xl font-bold text-[#1e3a5f] dark:text-white mb-2">Page not found</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
          The page you're looking for doesn't exist, or may have moved.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link prefetch={false}
            href="/"
            className="flex items-center gap-2 px-5 py-2.5 bg-[#7c3aed] text-white rounded-xl font-medium text-sm hover:bg-[#6d28d9] transition"
          >
            <Home className="w-4 h-4" /> Go to Homepage
          </Link>
          <Link prefetch={false}
            href="/categories"
            className="flex items-center gap-2 px-5 py-2.5 border-2 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-xl font-medium text-sm hover:bg-gray-50 dark:hover:bg-white/5 transition"
          >
            <Search className="w-4 h-4" /> Browse Categories
          </Link>
        </div>
      </div>
    </div>
  );
}
