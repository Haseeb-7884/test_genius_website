// Old blog / job addresses that must never turn into 404s (Recovery plan point 7).
// The database fills public.slug_redirects automatically (triggers on blogs and jobs):
//  - a published post's slug is changed in the portal  -> old address 301s to the new one,
//  - a published post is deleted                        -> old address 301s to /blog or /jobs.
// The whole table is small, so the server reads it at most once every 5 minutes and keeps it in
// memory: no extra database work per page view. If the database is slow or down, the last copy
// is used and pages are never held up.

const TTL_MS = 5 * 60 * 1000;
const RETRY_MS = 60 * 1000;
const PATH_RE = /^\/(blog|jobs)\/[^/]+$/;

let map: Map<string, string> | null = null;
let loadedAt = 0;
let inflight: Promise<Map<string, string>> | null = null;

async function load(): Promise<Map<string, string>> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return map || new Map();
  try {
    const res = await fetch(`${url}/rest/v1/slug_redirects?select=old_path,new_path`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) throw new Error(String(res.status));
    const rows = (await res.json()) as { old_path: string; new_path: string }[];
    const next = new Map<string, string>();
    for (const r of rows) if (r.old_path && r.new_path && r.old_path !== r.new_path) next.set(r.old_path, r.new_path);
    map = next;
    loadedAt = Date.now();
  } catch {
    // Table missing (SQL not run yet) or database busy: try again in a minute, keep what we have.
    loadedAt = Date.now() - TTL_MS + RETRY_MS;
  }
  return map || new Map();
}

/** The new address for an old /blog/<slug> or /jobs/<slug> path, or null. */
export async function findSlugRedirect(pathname: string): Promise<string | null> {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (!PATH_RE.test(path)) return null;
  if (!map || Date.now() - loadedAt > TTL_MS) {
    if (!inflight) inflight = load().finally(() => { inflight = null; });
    if (!map) await inflight; // first request after a restart waits once; later ones use the old copy
  }
  const to = map?.get(path);
  return to && to !== path ? to : null;
}
