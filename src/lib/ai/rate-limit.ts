/**
 * AI-specific payload limits. Shared HTTP guards live in `@/lib/http-limits`
 * and `@/lib/api-guard` — do not reintroduce ad-hoc request.json() in routes.
 */
export {
  BodyTooLargeError,
  clientKeyFromRequest,
  consumeRateLimit,
  readLimitedJsonBody,
  resetRateLimitsForTests,
} from "@/lib/http-limits"

export const AI_RATE_LIMIT = {
  windowMs: 60_000,
  maxRequests: 20,
} as const

export const AI_PAYLOAD_LIMITS = {
  maxMessageChars: 2_000,
  maxHistoryItems: 12,
  maxHistoryItemChars: 1_500,
  maxBodyBytes: 48_000,
} as const
