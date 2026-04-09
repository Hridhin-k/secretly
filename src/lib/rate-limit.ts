/**
 * Simple in-memory rate limiter for API routes (best-effort per server instance).
 * For strict global limits in production, use Redis or an edge rate-limit service.
 */

type Bucket = { count: number; resetAt: number };

const globalStore = new Map<string, Bucket>();

export function checkRateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterSec?: number } {
  const now = Date.now();
  let bucket = globalStore.get(key);
  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 0, resetAt: now + windowMs };
  }
  bucket.count += 1;
  globalStore.set(key, bucket);

  if (bucket.count > limit) {
    const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    return { ok: false, retryAfterSec };
  }
  return { ok: true };
}

export function clientKey(prefix: string, userId: string | undefined, ip: string | undefined): string {
  return `${prefix}:${userId ?? "anon"}:${ip ?? "unknown"}`;
}
