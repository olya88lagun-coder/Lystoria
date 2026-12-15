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

  it("opens a new Pripyat place on episode 4", () => {
    const mid = getUnlockedWorld("chernobyl", ep(3))
    expect(mid.places.some((p) => p.id === "pripyat-yard")).toBe(false)
    const late = getUnlockedWorld("chernobyl", ep(4))
    expect(late.places.some((p) => p.id === "pripyat-yard")).toBe(true)
    expect(late.confusionNodes.some((n) => n.id === "liquidators-cost")).toBe(
      true
    )
  })

  it("uses dedicated fog and pads episode labels", () => {
    const world = getWorld("chernobyl")!
    expect(world.placeFogSrc).toMatch(/places\/chernobyl\/fog/)
    expect(world.episodeGuides?.[4]?.label).toMatch(/^S01E05/)
  })

  it("deepens analyses with discussion questions and unlocks quiz only at E05", () => {
    const world = getWorld("chernobyl")!
    expect(world.confusionNodes).toHaveLength(7)
    expect(world.confusionNodes.every((node) => node.discussionQuestion)).toBe(true)
    expect(world.timeline.every((event) => (event.characterIds?.length ?? 0) > 0)).toBe(true)
    expect(world.understandingCheck?.questions).toHaveLength(6)
    expect(world.understandingCheck?.unlockedAt).toEqual(
      expect.objectContaining({ kind: "episode", season: 1, episode: 5 })
    )

    const early = getUnlockedWorld("chernobyl", ep(1))
    expect(early.confusionNodes.some((n) => n.id === "drama-vs-history")).toBe(false)

    const finale = getUnlockedWorld("chernobyl", ep(5))
    expect(finale.confusionNodes.some((n) => n.id === "drama-vs-history")).toBe(true)
    expect(finale.confusionNodes.some((n) => n.id === "cost-of-truth")).toBe(true)
  })
})
