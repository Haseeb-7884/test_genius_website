// Tiny in-memory cache for the few routes that are expensive to build and requested by many
// visitors or bots (search index, sitemap). The site runs as one long-lived server process,
// so a value built once is reused for `ttlMs`; simultaneous requests share one build, and if a
// rebuild fails the previous value keeps being served instead of an error.
type Entry<T> = { at: number; value: T };

const store = new Map<string, Entry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();

export async function memoCached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key) as Entry<T> | undefined;
  if (hit && Date.now() - hit.at < ttlMs) return hit.value;

  let pending = inflight.get(key) as Promise<T> | undefined;
  if (!pending) {
    pending = load()
      .then((value) => { store.set(key, { at: Date.now(), value }); return value; })
      .finally(() => { inflight.delete(key); });
    inflight.set(key, pending);
  }
  try {
    return await pending;
  } catch (e) {
    if (hit) return hit.value;
    throw e;
  }
}
