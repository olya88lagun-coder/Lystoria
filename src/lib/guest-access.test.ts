import { describe, expect, it } from "vitest"
import { guestFreeGrants, isGuestFreeWorld } from "@/lib/guest-access"
import { freePersonalBetaWorldIds } from "@/lib/plans"

describe("guest access", () => {
  it("only gifts free personal-beta worlds", () => {
    const grants = guestFreeGrants()
    expect(Object.keys(grants).sort()).toEqual(freePersonalBetaWorldIds().sort())
    expect(grants.chernobyl).toBeUndefined()
  })

  it("allows free beta and thin works for guests", () => {
    expect(isGuestFreeWorld("master-and-margarita")).toBe(true)
    expect(isGuestFreeWorld("little-prince")).toBe(true)
    expect(isGuestFreeWorld("arrival")).toBe(true)
    expect(isGuestFreeWorld("chernobyl")).toBe(false)
    expect(isGuestFreeWorld("the-prestige")).toBe(false)
  })
})
