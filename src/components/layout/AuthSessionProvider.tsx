'use client';

import { SessionProvider } from 'next-auth/react';
import { ReactNode } from 'react';

// Thin client wrapper — next-auth/react's SessionProvider (and the
// useSession()/signIn()/signOut() hooks built on it) only work inside a
// Client Component tree, but RootLayout itself stays a Server Component.
// Same pattern as ThemeProvider right next to it. Wrapping the whole app
// here is harmless even before any page actually uses a session — with no
// NextAuth session cookie present, useSession() just reports
// unauthenticated, exactly like today.
export default function AuthSessionProvider({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
