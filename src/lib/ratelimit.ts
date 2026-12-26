// Abuse protection. Put this file at src/lib/ratelimit.ts
// Both limits live in server memory. On Vercel each server instance has its own
// memory, so the limits are approximate. This is a known limitation (see README).

// Allows `limit` calls per `windowMs` for each key (for example, each IP address).
export function createLimiter(limit: number, windowMs: number, now: () => number = Date.now) {
  const hits = new Map<string, number[]>();
  return {
    check(key: string): { ok: boolean; retryAfterSec: number } {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((x) => t - x < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return { ok: false, retryAfterSec: Math.ceil((windowMs - (t - recent[0])) / 1000) };
      }
      recent.push(t);
      hits.set(key, recent);
      if (hits.size > 5000) {
        for (const [k, v] of hits) {
          if (!v.some((x) => t - x < windowMs)) hits.delete(k);
        }
      }
      return { ok: true, retryAfterSec: 0 };
    },
  };
}

// A daily cap on total AI calls: our spend cap. Resets at midnight UTC.
export function createDailyCap(max: number, now: () => number = Date.now) {
  const dayOf = (t: number) => Math.floor(t / 86_400_000);
  let day = dayOf(now());
  let count = 0;
  return {
    tryConsume(): boolean {
      const today = dayOf(now());
      if (today !== day) {
        day = today;
        count = 0;
      }
      if (count >= max) return false;
      count += 1;
      return true;
    },
  };
}
