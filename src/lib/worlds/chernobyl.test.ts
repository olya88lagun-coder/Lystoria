import { describe, expect, it } from "vitest"
import { buildAtlasRails } from "@/lib/atlas"
import { companionPrompts } from "@/lib/work-prompts"
import { getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"
import { normalizeBookmarkForWork } from "@/lib/progress-server"

const ep = (episode: number) =>
  ({
    kind: "episode" as const,
    season: 1,
    episode,
    label: `S01E0${episode}`,
  })

describe("Chernobyl closed world", () => {
  it("marks Chernobyl as a series closed world", () => {
    const work = getWork("chernobyl")
    expect(work?.kind).toBe("series")
    expect(work?.hasWorld).toBe(true)
    expect(getWorld("chernobyl")?.episodeGuides?.length).toBe(5)
  })

  it("unlocks plant cast by episode 1 and Legasov by episode 2", () => {
    const early = getUnlockedWorld("chernobyl", ep(1))
    expect(early.characters.map((c) => c.id)).toEqual(
      expect.arrayContaining(["dyatlov", "lyudmilla", "vasily"])
    )
    expect(early.characters.some((c) => c.id === "legasov")).toBe(false)

    const mid = getUnlockedWorld("chernobyl", ep(2))
    expect(mid.characters.some((c) => c.id === "legasov")).toBe(true)
    expect(mid.episodeGuides.length).toBe(2)
  })

  it("builds three atlas rails for plant / pripyat / power", () => {
    const world = getWorld("chernobyl")!
    const rails = buildAtlasRails(world, ep(2))
    expect(rails.map((r) => r.axis).sort()).toEqual(
      ["plant", "power", "pripyat"].sort()
    )
  })

  it("normalizes episode bookmarks to guide labels", () => {
    const normalized = normalizeBookmarkForWork("chernobyl", ep(1))
    expect(normalized?.label).toMatch(/1:23:45/)
  })

  it("serves Chernobyl companion chips by episode", () => {
    const work = getWork("chernobyl")!
    const prompts = companionPrompts(work, ep(2))
    expect(prompts.some((p) => p.includes("Легасов"))).toBe(true)
  })
})
