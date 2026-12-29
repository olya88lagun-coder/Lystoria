import { describe, expect, it } from "vitest"
import {
  canUseClosedDepth,
  personalBetaGrants,
  resolveWorldAccess,
} from "@/lib/access"
import { catalogEntries, liveClosedWorldIds } from "@/lib/catalog"
import { isLibraryOwner } from "@/lib/library-owner"
import {
  freePersonalBetaWorldIds,
  getPlan,
  ownerLibraryWorldIds,
  PLAN_OFFERS,
  seededLibraryWorldIds,
} from "@/lib/plans"

describe("world access", () => {
  it("opens Dead Poets Society with the free guest grant", () => {
    const id = "dead-poets-society"
    expect(canUseClosedDepth(resolveWorldAccess(id, {}))).toBe(false)
    expect(canUseClosedDepth(resolveWorldAccess(id, personalBetaGrants(false)))).toBe(true)
  })

  it("keeps Shawshank free through the same guest grant as the other curated films", () => {
    const grants = personalBetaGrants(false)
    expect(grants["shawshank-redemption"]?.access).toBe("owned")
    expect(canUseClosedDepth(resolveWorldAccess("shawshank-redemption", grants))).toBe(true)
  })

  it("opens Stalker through the free personal-beta grant", () => {
    const grants = personalBetaGrants(false)
    expect(grants.stalker?.access).toBe("owned")
    expect(resolveWorldAccess("stalker", grants).kind).toBe("owned")
  })

  it("locks closed worlds without a grant", () => {
    const resolved = resolveWorldAccess("chernobyl", {})
    expect(resolved).toEqual({ kind: "locked", reason: "closed-world" })
    expect(canUseClosedDepth(resolved)).toBe(false)
  })

  it("opens closed worlds with owned grant", () => {
    const resolved = resolveWorldAccess("chernobyl", {
      chernobyl: { access: "owned", source: "mock-checkout" },
    })
    expect(resolved.kind).toBe("owned")
    expect(canUseClosedDepth(resolved)).toBe(true)
  })

  it("gifts free beta worlds to any viewer, not Chernobyl", () => {
    const grants = personalBetaGrants(false)
    expect(Object.keys(grants).sort()).toEqual(freePersonalBetaWorldIds().sort())
    expect(grants["master-and-margarita"]?.source).toBe("personal-beta")
    expect(grants.beartown?.source).toBe("personal-beta")
    expect(grants.friends?.source).toBe("personal-beta")
    expect(grants.chernobyl).toBeUndefined()
  })

  it("gifts the full library only to the owner", () => {
    const grants = personalBetaGrants(true)
    expect(Object.keys(grants).sort()).toEqual(ownerLibraryWorldIds().sort())
    expect(grants.chernobyl?.source).toBe("personal-beta")
    expect(seededLibraryWorldIds(true).sort()).toEqual(liveClosedWorldIds().sort())
  })
})

describe("library owner", () => {
  it("recognizes the local invented owner email", () => {
    expect(isLibraryOwner("library-owner@example.com")).toBe(true)
    expect(isLibraryOwner("Library-Owner@Example.com")).toBe(true)
    expect(isLibraryOwner("someone.else@example.com")).toBe(false)
    expect(isLibraryOwner("")).toBe(false)
  })
})

describe("catalog", () => {
  it("lists live closed worlds and soon teasers", () => {
    const entries = catalogEntries()
    expect(entries.some((e) => e.workId === "chernobyl" && e.status === "live")).toBe(
      true
    )
    expect(entries.some((e) => e.status === "soon" && e.title.includes("престолов"))).toBe(
      true
    )
  })
})

describe("plans", () => {
  it("sells Chernobyl world and a club covering live worlds", () => {
    expect(getPlan("world-chernobyl")?.workIds).toEqual(["chernobyl"])
    expect(getPlan("echo-club")?.workIds.sort()).toEqual(liveClosedWorldIds().sort())
    expect(PLAN_OFFERS.every((p) => p.priceRub > 0)).toBe(true)
  })
})
