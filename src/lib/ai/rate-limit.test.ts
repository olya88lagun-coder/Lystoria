import { describe, expect, it, beforeEach } from "vitest"
import {
  AI_PAYLOAD_LIMITS,
  AI_RATE_LIMIT,
  BodyTooLargeError,
  consumeRateLimit,
  readLimitedJsonBody,
  resetRateLimitsForTests,
} from "@/lib/ai/rate-limit"

describe("consumeRateLimit", () => {
  beforeEach(() => {
    resetRateLimitsForTests()
  })

  it("allows up to max requests in the window", () => {
    const start = 1_000_000
    for (let i = 0; i < AI_RATE_LIMIT.maxRequests; i += 1) {
      expect(consumeRateLimit("ip:1", start + i, AI_RATE_LIMIT).ok).toBe(true)
    }
    const blocked = consumeRateLimit(
      "ip:1",
      start + AI_RATE_LIMIT.maxRequests,
      AI_RATE_LIMIT
    )
    expect(blocked.ok).toBe(false)
    if (!blocked.ok) {
      expect(blocked.retryAfterSec).toBeGreaterThan(0)
    }
  })

  it("isolates keys", () => {
    const start = 2_000_000
    for (let i = 0; i < AI_RATE_LIMIT.maxRequests; i += 1) {
      expect(consumeRateLimit("ip:a", start + i, AI_RATE_LIMIT).ok).toBe(true)
    }
    expect(consumeRateLimit("ip:b", start, AI_RATE_LIMIT).ok).toBe(true)
  })

  it("frees slots after the window", () => {
    const start = 3_000_000
    for (let i = 0; i < AI_RATE_LIMIT.maxRequests; i += 1) {
      expect(consumeRateLimit("ip:c", start + i, AI_RATE_LIMIT).ok).toBe(true)
    }
    expect(
      consumeRateLimit(
        "ip:c",
        start + AI_RATE_LIMIT.windowMs + 1,
        AI_RATE_LIMIT
      ).ok
    ).toBe(true)
  })
})

describe("readLimitedJsonBody", () => {
  it("parses a small JSON body", async () => {
    const request = new Request("http://localhost/api/ai", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: "hi", workId: "w1" }),
    })
    await expect(
      readLimitedJsonBody(request, AI_PAYLOAD_LIMITS.maxBodyBytes)
    ).resolves.toEqual({
      message: "hi",
      workId: "w1",
    })
  })

  it("rejects oversized Content-Length before reading", async () => {
    const request = new Request("http://localhost/api/ai", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "content-length": String(AI_PAYLOAD_LIMITS.maxBodyBytes + 1),
      },
      body: "{}",
    })
    await expect(
      readLimitedJsonBody(request, AI_PAYLOAD_LIMITS.maxBodyBytes)
    ).rejects.toBeInstanceOf(BodyTooLargeError)
  })

  it("rejects a streamed body that exceeds the byte cap", async () => {
    const oversized = "x".repeat(AI_PAYLOAD_LIMITS.maxBodyBytes + 8)
    const request = new Request("http://localhost/api/ai", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pad: oversized }),
    })
    await expect(readLimitedJsonBody(request, 64)).rejects.toBeInstanceOf(
      BodyTooLargeError
    )
  })
})
