import { describe, expect, it } from "vitest"
import {
  canUseClosedDepth,
  personalBetaGrants,
  resolveWorldAccess,
} from "@/lib/access"
import { catalogEntries, liveClosedWorldIds } from "@/lib/catalog"
import { getPlan, personalBetaWorldIds, PLAN_OFFERS } from "@/lib/plans"

describe("world access", () => {
  it("treats thin shelf works as free", () => {
    const resolved = resolveWorldAccess("stalker", {})
    expect(resolved.kind).toBe("free")
    expect(canUseClosedDepth(resolved)).toBe(true)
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

  it("seeds personal library grants for all live closed worlds", () => {
    const grants = personalBetaGrants()
    expect(Object.keys(grants).sort()).toEqual(personalBetaWorldIds().sort())
    expect(grants["master-and-margarita"]?.source).toBe("personal-beta")
    expect(grants.beartown?.source).toBe("personal-beta")
    expect(grants.friends?.source).toBe("personal-beta")
    expect(grants.chernobyl?.source).toBe("personal-beta")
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
