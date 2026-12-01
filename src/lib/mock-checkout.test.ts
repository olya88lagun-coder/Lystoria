import { describe, expect, it, afterEach } from "vitest"
import { isMockCheckoutArmed } from "@/lib/mock-checkout"

describe("isMockCheckoutArmed", () => {
  const keys = ["ECHO_MOCK_CHECKOUT", "CURSOR_APP_ID", "VERCEL"] as const
  const snapshot = Object.fromEntries(
    keys.map((key) => [key, process.env[key]])
  )

  afterEach(() => {
    for (const key of keys) {
      const value = snapshot[key]
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  })

  it("allows mock checkout on a bare local process", () => {
    delete process.env.ECHO_MOCK_CHECKOUT
    delete process.env.CURSOR_APP_ID
    delete process.env.VERCEL
    expect(isMockCheckoutArmed()).toBe(true)
  })

  it("blocks mock checkout on a hosted app without the arming flag", () => {
    delete process.env.ECHO_MOCK_CHECKOUT
    process.env.CURSOR_APP_ID = "app_test"
    expect(isMockCheckoutArmed()).toBe(false)
  })

  it("ignores ECHO_MOCK_CHECKOUT on hosted apps", () => {
    process.env.CURSOR_APP_ID = "app_test"
    process.env.ECHO_MOCK_CHECKOUT = "1"
    expect(isMockCheckoutArmed()).toBe(false)
  })

  it("blocks mock checkout when Vercel marks the host", () => {
    delete process.env.CURSOR_APP_ID
    process.env.VERCEL = "1"
    process.env.ECHO_MOCK_CHECKOUT = "1"
    expect(isMockCheckoutArmed()).toBe(false)
  })
})
