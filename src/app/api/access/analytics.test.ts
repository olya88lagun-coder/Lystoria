import { describe, expect, it, vi } from "vitest"
import { POST } from "./route"

const { guard } = vi.hoisted(() => ({ guard: vi.fn() }))
vi.mock("@/lib/api-guard", () => ({ guardJsonPostAllowGuest: guard, isGuardResponse: () => false }))
vi.mock("@/lib/access-server", () => ({
  loadWorldGrants: async () => ({}), listActivePlans: async () => [], listWaitlist: async () => [],
}))
vi.mock("@/lib/library-owner", () => ({ isLibraryOwner: (email: string) => email === "owner@example.org" }))
vi.mock("@/lib/guest-access", () => ({ guestFreeGrants: () => ({}) }))
vi.mock("@/lib/catalog", () => ({ catalogEntries: () => [] }))
vi.mock("@/lib/plans", () => ({ PLAN_OFFERS: [] }))

describe("analytics permission in the existing access response", () => {
  it.each([
    ["anonymous", null, true],
    ["ordinary reader", { email: "reader@example.org" }, true],
    ["owner", { email: "owner@example.org" }, false],
    ["simulated identity", { simulated: true }, false],
    ["preview", { stage: "preview" }, false],
  ] as const)("gates %s without exposing account information", async (_, fields, expected) => {
    guard.mockResolvedValueOnce(fields ? {
      mode: "verified",
      identity: { sub: "viewer-id", emailVerified: true, simulated: false, stage: "production", ...fields },
    } : { mode: "guest" })
    const response = await POST(new Request("https://lystoria.ru/api/access", { method: "POST" }))
    const data = await response.json()
    expect(data.allowAnalytics).toBe(expected)
    expect(response.headers.get("cache-control")).toContain("no-store")
    expect(JSON.stringify(data)).not.toMatch(/example\.org|viewer-id/)
  })
})
