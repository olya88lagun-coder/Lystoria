import { sql } from "@/lib/db"

export type RateLimitResult =
  | { ok: true }
  | { ok: false; retryAfterSec: number }

export type RateLimitConfig = {
  windowMs: number
  maxRequests: number
}

type Bucket = {
  timestamps: number[]
}

const buckets = new Map<string, Bucket>()
const databaseUrl = process.env.DATABASE_URL?.trim() ?? ""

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
  maxBytes: number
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

/** In-memory sliding window — used in tests and when DATABASE_URL is unset. */
export function consumeRateLimit(
  key: string,
  now = Date.now(),
  limits: RateLimitConfig
): RateLimitResult {
  const bucket = buckets.get(key) ?? { timestamps: [] }
  const cutoff = now - limits.windowMs
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff)

  if (bucket.timestamps.length >= limits.maxRequests) {
    const oldest = bucket.timestamps[0] ?? now
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + limits.windowMs - now) / 1000)
    )
    buckets.set(key, bucket)
    return { ok: false, retryAfterSec }
  }

  bucket.timestamps.push(now)
  buckets.set(key, bucket)
  return { ok: true }
}

/**
 * Shared sliding window across host instances when Postgres is configured.
 * Falls back to in-memory for local/tests without DATABASE_URL.
 */
export async function consumeRateLimitShared(
  key: string,
  now = Date.now(),
  limits: RateLimitConfig
): Promise<RateLimitResult> {
  if (!databaseUrl) {
    return consumeRateLimit(key, now, limits)
  }

  const windowStart = new Date(now - limits.windowMs)
  await sql(
    `DELETE FROM rate_limit_hits
     WHERE bucket_key = $1 AND hit_at < $2`,
    [key, windowStart.toISOString()]
  )

  const rows = await sql<{ count: string }>(
    `SELECT COUNT(*)::text AS count
     FROM rate_limit_hits
     WHERE bucket_key = $1 AND hit_at >= $2`,
    [key, windowStart.toISOString()]
  )
  const count = Number(rows[0]?.count ?? 0)
  if (count >= limits.maxRequests) {
    const oldestRows = await sql<{ hit_at: string }>(
      `SELECT hit_at::text
       FROM rate_limit_hits
       WHERE bucket_key = $1 AND hit_at >= $2
       ORDER BY hit_at ASC
       LIMIT 1`,
      [key, windowStart.toISOString()]
    )
    const oldestMs = oldestRows[0]?.hit_at
      ? Date.parse(oldestRows[0].hit_at)
      : now
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldestMs + limits.windowMs - now) / 1000)
    )
    return { ok: false, retryAfterSec }
  }

  await sql(
    `INSERT INTO rate_limit_hits (bucket_key, hit_at) VALUES ($1, $2)`,
    [key, new Date(now).toISOString()]
  )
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
