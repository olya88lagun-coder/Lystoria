import { describe, expect, it } from "vitest"
import { buildAtlasPins, buildAtlasRails } from "@/lib/atlas"
import { masterAndMargaritaWorld } from "@/lib/worlds/master-and-margarita"

const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })

describe("atlas board", () => {
  it("places Moscow and Pilate pins with map coordinates", () => {
    const pins = buildAtlasPins(masterAndMargaritaWorld, ch(2))
    const ponds = pins.find((p) => p.id === "patriarch-ponds")
    const pilate = pins.find((p) => p.id === "pilate-layer")
    expect(ponds?.unlocked).toBe(true)
    expect(ponds?.layer).toBe("moscow")
    expect(ponds?.x).toBeGreaterThan(0)
    expect(pilate?.unlocked).toBe(true)
    expect(pilate?.layer).toBe("pilate")
  })

  it("keeps locked pins on the map without revealing later places as open", () => {
    const pins = buildAtlasPins(masterAndMargaritaWorld, ch(1))
    const variety = pins.find((p) => p.id === "variety-theatre")
    expect(variety?.unlocked).toBe(false)
  })

  it("keeps the three narrative rails without revealing late events", () => {
    const rails = buildAtlasRails(masterAndMargaritaWorld, ch(5))
    expect(rails.map((r) => r.axis)).toEqual(["moscow", "pilate", "between"])
    expect(rails[2].events).toEqual([])
    expect(buildAtlasRails(masterAndMargaritaWorld, ch(29))[2].events.map(e => e.id)).toContain("light-and-peace")
    expect(rails[0].events.length).toBeGreaterThan(0)
    expect(rails[1].events.some((e) => e.id === "pilate-interrogation")).toBe(
      true
    )
  })

  it("ships curated images for every place", () => {
    for (const place of masterAndMargaritaWorld.places) {
      expect(place.imageSrc).toMatch(/^\/places\/master-and-margarita\/.+\.jpg$/)
    }
  })
})
