import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Subscription confirmed',
  robots: { index: false, follow: false },
};

export default function NewsletterConfirmedPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <CheckCircle2 className="w-14 h-14 mx-auto text-emerald-500 mb-4" />
      <h1 className="text-2xl font-bold text-[#1e3a5f] dark:text-white mb-2">You are subscribed</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-6">Thank you for confirming. You will now get new jobs and articles from TestGenius by email.</p>
      <Link prefetch={false} href="/jobs" className="text-[#7c3aed] font-medium hover:underline">Browse latest jobs →</Link>
    </div>
  );
}
