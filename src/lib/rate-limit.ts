// Simple in-memory rate limiter for API routes
// In production with Redis enabled, swap to ioredis-based sliding window

const store = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true; // allowed
  }

  if (entry.count >= limit) return false; // blocked

  entry.count++;
  return true; // allowed
}

export function getRateLimitKey(ip: string, action: string) {
  return `rl:${action}:${ip}`;
}
