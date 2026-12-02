import { describe, expect, it } from "vitest"
import { guestFreeGrants } from "@/lib/guest-access"
import { canReadMediaPath, workIdFromMediaPath } from "@/lib/media-access"

describe("media access", () => {
  it("maps artwork paths to work ids", () => {
    expect(workIdFromMediaPath(["covers", "beartown.jpg"])).toBe("beartown")
    expect(workIdFromMediaPath(["portraits", "chernobyl", "legasov.jpg"])).toBe(
      "chernobyl"
    )
    expect(workIdFromMediaPath(["places", "friends", "central-perk.jpg"])).toBe(
      "friends"
    )
  })

  it("allows covers without a world grant", () => {
    const result = canReadMediaPath(["covers", "chernobyl.jpg"], {})
    expect(result).toEqual({ ok: true })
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

