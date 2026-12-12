import { describe, expect, it } from "vitest"
import { normalizeEmail, viewerSubForEmail } from "@/lib/auth/email"
import { issueLoginCode, verifyLoginCode } from "@/lib/auth/otp"
import { createEmailSession, readEmailSessionFromToken } from "@/lib/auth/session"

describe("email normalization", () => {
  it("accepts and lowercases emails", () => {
    expect(normalizeEmail("  Ada@Example.COM ")).toBe("ada@example.com")
    expect(normalizeEmail("nope")).toBeNull()
    expect(viewerSubForEmail("ada@example.com")).toBe("email:ada@example.com")
  })
})

describe("otp + session", () => {
  it("verifies a fresh code and opens a session", async () => {
    const email = `reader-${Date.now()}@example.com`
    const issued = await issueLoginCode(email)
    expect(issued.ok).toBe(true)
    if (!issued.ok) throw new Error("issue failed")
    expect(issued.code).toMatch(/^\d{6}$/)

    expect((await verifyLoginCode(email, "000000")).ok).toBe(false)
    // Wrong attempt consumed one try; re-issue blocked by cooldown — use correct code from first issue.
    const verified = await verifyLoginCode(email, issued.code)
    expect(verified.ok).toBe(true)

    const { token, session } = await createEmailSession(email)
    expect(session.viewerSub).toBe(`email:${email}`)
    expect((await readEmailSessionFromToken(token))?.email).toBe(email)
  }, 20000) // Includes cold PGlite/WASM startup and real migrations.

  it("enforces resend cooldown", async () => {
    const email = `cool-${Date.now()}@example.com`
    const first = await issueLoginCode(email)
    expect(first.ok).toBe(true)
    const second = await issueLoginCode(email)
    expect(second.ok).toBe(false)
  })
})
