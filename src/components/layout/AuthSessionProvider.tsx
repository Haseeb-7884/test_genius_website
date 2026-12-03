import { ReactNode } from 'react';

// Intentionally a pass-through. next-auth's SessionProvider called /api/auth/session
// (a server function) on EVERY page load and tab focus for EVERY visitor, which used
// hosting credits and nothing on the site reads that session (the navbar is delinked;
// the only next-auth use is signIn() on /auth/google-start, which works without it).
export default function AuthSessionProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
