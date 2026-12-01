import { describe, expect, it, beforeEach } from "vitest"
import {
  AI_RATE_LIMIT,
  consumeRateLimit,
  resetRateLimitsForTests,
} from "@/lib/ai/rate-limit"

describe("consumeRateLimit", () => {
  beforeEach(() => {
    resetRateLimitsForTests()
  })

  it("allows up to max requests in the window", () => {
    const start = 1_000_000
    for (let i = 0; i < AI_RATE_LIMIT.maxRequests; i += 1) {
      expect(consumeRateLimit("ip:1", start + i).ok).toBe(true)
    }
    const blocked = consumeRateLimit("ip:1", start + AI_RATE_LIMIT.maxRequests)
    expect(blocked.ok).toBe(false)
    if (!blocked.ok) {
      expect(blocked.retryAfterSec).toBeGreaterThan(0)
    }
  })

  it("isolates keys", () => {
    const start = 2_000_000
    for (let i = 0; i < AI_RATE_LIMIT.maxRequests; i += 1) {
      expect(consumeRateLimit("ip:a", start + i).ok).toBe(true)
    }
    expect(consumeRateLimit("ip:b", start).ok).toBe(true)
  })

  it("frees slots after the window", () => {
    const start = 3_000_000
    for (let i = 0; i < AI_RATE_LIMIT.maxRequests; i += 1) {
      expect(consumeRateLimit("ip:c", start + i).ok).toBe(true)
    }
    expect(consumeRateLimit("ip:c", start + AI_RATE_LIMIT.windowMs + 1).ok).toBe(
      true
    )
  })
})
