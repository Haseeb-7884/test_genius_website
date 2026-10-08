import { NextRequest } from 'next/server';

// Small in-memory, best-effort per-IP limiter (same approach as the other
// public routes; per-serverless-instance, so it blunts abuse rather than
// guaranteeing a hard cap). Each route gets its own bucket via `makeLimiter`.
export function makeLimiter(windowMs: number, max: number) {
  const store = new Map<string, number[]>();
  return (ip: string): boolean => {
    const now = Date.now();
    const recent = (store.get(ip) || []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      store.set(ip, recent);
      return true;
    }
    recent.push(now);
    store.set(ip, recent);
    return false;
  };
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}
