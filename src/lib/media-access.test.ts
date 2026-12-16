import { describe, expect, it } from "vitest"
import { guestFreeGrants } from "@/lib/guest-access"
import { canReadMediaPath, workIdFromMediaPath } from "@/lib/media-access"
import { canOpenArrivalAnalysis, arrivalCompletedBookmark, requiresArrivalFullView } from "@/lib/arrival-workspace"
import {
  canOpenShutterIslandAnalysis,
  requiresShutterIslandFullView,
  shutterIslandCompletedBookmark,
} from "@/lib/shutter-island-workspace"
import {
  canOpenStalkerAnalysis,
  requiresStalkerFullView,
  stalkerCompletedBookmark,
} from "@/lib/stalker-workspace"
import { canOpenPrestigeAnalysis, prestigeCompletedBookmark, requiresPrestigeFullView } from "@/lib/prestige-workspace"

describe("media access", () => {
  it("maps artwork paths to work ids", () => {
    expect(workIdFromMediaPath(["covers", "beartown.jpg"])).toBe("beartown")
    expect(workIdFromMediaPath(["portraits", "chernobyl", "legasov.jpg"])).toBe(
      "chernobyl"
    )
    expect(workIdFromMediaPath(["places", "friends", "central-perk.jpg"])).toBe(
      "friends"
    )
    expect(
      workIdFromMediaPath(["atmospheres", "true-detective-s1-hero.jpg"])
    ).toBe("true-detective")
    expect(
      workIdFromMediaPath(["atmospheres", "true-detective-s2-hero.jpg"])
    ).toBe("true-detective")
    expect(workIdFromMediaPath(["atmospheres", "true-detective-s1.jpg"])).toBe(
      "true-detective"
    )
    expect(workIdFromMediaPath(["atmospheres", "severance.jpg"])).toBe(
      "severance"
    )
  })

  it("allows covers without a world grant", () => {
    const result = canReadMediaPath(["covers", "chernobyl.jpg"], {})
    expect(result).toEqual({ ok: true })
  })

  it("keeps the Prestige header public and the remaining artwork behind full-view verification", () => {
    expect(canReadMediaPath(["places", "the-prestige", "header.webp"], {})).toEqual({ ok: true })
    const portrait = canReadMediaPath(["portraits", "the-prestige", "angier.webp"], {})
    expect(portrait.ok).toBe(false)
    if (!portrait.ok) expect(portrait.status).toBe(403)
    expect(requiresPrestigeFullView(["places", "the-prestige", "water-tank.webp"])).toBe(true)
    expect(requiresPrestigeFullView(["places", "the-prestige", "header.webp"])).toBe(false)
    expect(canOpenPrestigeAnalysis(prestigeCompletedBookmark())).toBe(true)
    expect(canOpenPrestigeAnalysis({ kind: "timecode", seconds: 7800, label: "01:..." })).toBe(false)
  })

  it("keeps the Arrival header public and opens remaining art once the free guest grant is present", () => {
    expect(canReadMediaPath(["places", "arrival", "header.webp"], {})).toEqual({ ok: true })
    const locked = canReadMediaPath(["portraits", "arrival", "louise.webp"], {})
    expect(locked.ok).toBe(false)
    if (!locked.ok) expect(locked.status).toBe(403)
    expect(canReadMediaPath(["portraits", "arrival", "louise.webp"], guestFreeGrants())).toEqual({ ok: true })
    expect(requiresArrivalFullView(["places", "arrival", "lakeside-house.webp"])).toBe(true)
    expect(requiresArrivalFullView(["places", "arrival", "header.webp"])).toBe(false)
    expect(canOpenArrivalAnalysis(arrivalCompletedBookmark())).toBe(true)
    expect(canOpenArrivalAnalysis({ kind: "timecode", seconds: 6960, label: "01:..." })).toBe(false)

    expect(canReadMediaPath(["places", "shutter-island", "header.webp"], {})).toEqual({ ok: true })
    expect(canReadMediaPath(["portraits", "shutter-island", "teddy.webp"], {})).toMatchObject({
      ok: false,
    })
    expect(
      canReadMediaPath(["portraits", "shutter-island", "teddy.webp"], guestFreeGrants())
    ).toEqual({ ok: true })
    expect(requiresShutterIslandFullView(["places", "shutter-island", "lighthouse.webp"])).toBe(
      true
    )
    expect(requiresShutterIslandFullView(["places", "shutter-island", "header.webp"])).toBe(false)
    expect(canOpenShutterIslandAnalysis(shutterIslandCompletedBookmark())).toBe(true)

    expect(canReadMediaPath(["places", "stalker", "header.webp"], {})).toEqual({ ok: true })
    expect(canReadMediaPath(["portraits", "stalker", "stalker.webp"], {})).toMatchObject({
      ok: false,
    })
    expect(canReadMediaPath(["portraits", "stalker", "stalker.webp"], guestFreeGrants())).toEqual({
      ok: true,
    })
    expect(requiresStalkerFullView(["places", "stalker", "room-threshold.webp"])).toBe(true)
    expect(requiresStalkerFullView(["places", "stalker", "header.webp"])).toBe(false)
    expect(canOpenStalkerAnalysis(stalkerCompletedBookmark())).toBe(true)
  })

  it("blocks closed-world portraits without a grant", () => {
    const result = canReadMediaPath(
      ["portraits", "chernobyl", "legasov.jpg"],
      {}
    )
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(403)
  })

  it("allows closed-world depth art with an owned grant", () => {
    const result = canReadMediaPath(["atmospheres", "beartown.jpg"], {
      beartown: { access: "owned", source: "personal-beta" },
    })
    expect(result).toEqual({ ok: true })
  })

  it("allows brand assets and rejects unknown media roots", () => {
    expect(canReadMediaPath(["brand", "listoria-fox.jpg"], {})).toEqual({
      ok: true,
    })
    const unknown = canReadMediaPath(["tmp", "secret.jpg"], {})
    expect(unknown.ok).toBe(false)
    if (!unknown.ok) expect(unknown.status).toBe(404)
  })

  it("lets public guests read free-world portraits but not paid ones", () => {
    const grants = guestFreeGrants()
    expect(
      canReadMediaPath(
        ["portraits", "master-and-margarita", "woland.jpg"],
        grants
      )
    ).toEqual({ ok: true })
    expect(
      canReadMediaPath(["atmospheres", "master-and-margarita.jpg"], grants)
    ).toEqual({ ok: true })
    const paid = canReadMediaPath(
      ["portraits", "chernobyl", "legasov.jpg"],
      grants
    )
    expect(paid.ok).toBe(false)
    if (!paid.ok) expect(paid.status).toBe(403)
  })
})

