// ── Auth system switch — "delink, don't delete" ────────────────────────────
// Per Usman: build the new custom auth system alongside the existing
// Supabase Auth one, not instead of it, so there's an instant fallback if
// the new system isn't ready/tested when the client's deadline arrives.
// Nothing about the old system (LoginPage.tsx, RegisterPage.tsx,
// AuthContext.tsx in the portal; middleware.ts/getServerUser() here) gets
// removed or edited as part of this — this flag is the single switch that
// decides which one is actually live, read by later phases once there's a
// real custom login UI to switch TO. Today it always resolves to 'supabase'
// (the flag exists but nothing reads it yet in a way that changes behavior)
// — that only changes once Phase 2+ wires a real alternative in.
//
// Set NEXT_PUBLIC_AUTH_MODE=custom in the hosting environment once the new
// system has been fully built and tested; leave it unset (or 'supabase')
// to keep using the current, proven system. NEXT_PUBLIC_ because both the
// website and — once the portal is updated in a later phase — the portal
// need to read this to decide which login flow to render.
export type AuthMode = 'supabase' | 'custom';

export function getAuthMode(): AuthMode {
  return process.env.NEXT_PUBLIC_AUTH_MODE === 'custom' ? 'custom' : 'supabase';
}
