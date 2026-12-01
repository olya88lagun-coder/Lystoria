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
  /** Hard cap on raw POST body before JSON.parse (message + history + overhead). */
  maxBodyBytes: 48_000,
} as const

export class BodyTooLargeError extends Error {
  constructor(message = "Request body too large") {
    super(message)
    this.name = "BodyTooLargeError"
  }
}

/**
 * Read and parse JSON only after enforcing a byte cap.
 * Rejects oversized Content-Length early and aborts the stream if the body
 * exceeds the limit without Content-Length.
 */
export async function readLimitedJsonBody<T>(
  request: Request,
  maxBytes: number = AI_PAYLOAD_LIMITS.maxBodyBytes
): Promise<T> {
  const contentLength = request.headers.get("content-length")
  if (contentLength != null) {
    const declared = Number(contentLength)
    if (Number.isFinite(declared) && declared > maxBytes) {
      throw new BodyTooLargeError()
    }
  }

  const reader = request.body?.getReader()
  if (!reader) {
    throw new SyntaxError("Unexpected end of JSON input")
  }

  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (!value?.byteLength) continue
    total += value.byteLength
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined)
      throw new BodyTooLargeError()
    }
    chunks.push(value)
  }

  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }

  const text = new TextDecoder("utf-8").decode(merged)
  return JSON.parse(text) as T
}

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
