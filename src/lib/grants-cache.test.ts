import { describe, expect, it, vi, beforeEach } from "vitest"

vi.mock("@/lib/access-server", () => ({
  loadWorldGrants: vi.fn(async () => ({
    "little-prince": { access: "owned", source: "personal-beta" },
  })),
}))

describe("grants cache", () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it("reuses loadWorldGrants within the TTL window", async () => {
    const { loadWorldGrants } = await import("@/lib/access-server")
    const { loadWorldGrantsCached, invalidateWorldGrantsCache } = await import(
      "@/lib/grants-cache"
    )
    invalidateWorldGrantsCache("viewer-1")
    const a = await loadWorldGrantsCached("viewer-1", {
      email: "a@example.com",
    })
    const b = await loadWorldGrantsCached("viewer-1", {
      email: "a@example.com",
    })
    expect(a).toEqual(b)
    expect(loadWorldGrants).toHaveBeenCalledTimes(1)
  })

  it("refetches after invalidate", async () => {
    const { loadWorldGrants } = await import("@/lib/access-server")
    const { loadWorldGrantsCached, invalidateWorldGrantsCache } = await import(
      "@/lib/grants-cache"
    )
    invalidateWorldGrantsCache("viewer-2")
    await loadWorldGrantsCached("viewer-2", { email: "b@example.com" })
    invalidateWorldGrantsCache("viewer-2", "b@example.com")
    await loadWorldGrantsCached("viewer-2", { email: "b@example.com" })
    expect(loadWorldGrants).toHaveBeenCalledTimes(2)
  })
})
