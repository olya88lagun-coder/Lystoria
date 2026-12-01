export type RateLimitResult =
  | { ok: true }
  | { ok: false; retryAfterSec: number }

type Bucket = {
  timestamps: number[]
}

const buckets = new Map<string, Bucket>()

export const AI_RATE_LIMIT = {
  windowMs: 60_000,
  maxRequests: 20,
} as const

export const AI_PAYLOAD_LIMITS = {
  maxMessageChars: 2_000,
  maxHistoryItems: 12,
  maxHistoryItemChars: 1_500,
} as const

/** In-memory sliding window. Fine for a single Node process / private app. */
export function consumeRateLimit(
  key: string,
  now = Date.now(),
  limits = AI_RATE_LIMIT
): RateLimitResult {
  const bucket = buckets.get(key) ?? { timestamps: [] }
  const cutoff = now - limits.windowMs
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff)

  if (bucket.timestamps.length >= limits.maxRequests) {
    const oldest = bucket.timestamps[0] ?? now
    const retryAfterSec = Math.max(1, Math.ceil((oldest + limits.windowMs - now) / 1000))
    buckets.set(key, bucket)
    return { ok: false, retryAfterSec }
  }

  bucket.timestamps.push(now)
  buckets.set(key, bucket)
  return { ok: true }
}

export function resetRateLimitsForTests() {
  buckets.clear()
}

export function clientKeyFromRequest(request: Request, userId?: string): string {
  const forwarded = request.headers.get("x-forwarded-for")
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  return userId?.trim() ? `user:${userId.trim()}` : `ip:${ip}`
}
