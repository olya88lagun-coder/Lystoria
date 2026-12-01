import { describe, expect, it } from "vitest"
import { companionPrompts } from "@/lib/work-prompts"
import { getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"

const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })

describe("Beartown closed world", () => {
  it("marks Медвежий угол as a dense book closed world", () => {
    const work = getWork("beartown")
    const world = getWorld("beartown")
    expect(work?.title).toBe("Медвежий угол")
    expect(work?.kind).toBe("book")
    expect(work?.hasWorld).toBe(true)
    expect(world?.chapterGuides?.length).toBeGreaterThanOrEqual(16)
    expect(world?.timeline.length).toBeGreaterThanOrEqual(12)
    expect(world?.confusionNodes.length).toBeGreaterThanOrEqual(6)
    expect(world?.placeFogSrc).toMatch(/atmospheres\/beartown/)
  })

  it("unlocks club pressure before the night fracture", () => {
    const early = getUnlockedWorld("beartown", ch(2))
    expect(early.confusionNodes.some((n) => n.id === "why-hockey")).toBe(true)
    expect(early.confusionNodes.some((n) => n.id === "what-happened-night")).toBe(
      false
    )
    const mid = getUnlockedWorld("beartown", ch(12))
    expect(mid.confusionNodes.some((n) => n.id === "what-happened-night")).toBe(
      true
    )
    expect(mid.timeline.some((t) => t.id === "fracture")).toBe(true)
  })

  it("serves Beartown companion chips by chapter", () => {
    const work = getWork("beartown")!
    const prompts = companionPrompts(work, ch(5))
    expect(prompts.some((p) => p.includes("Кевин") || p.includes("Амат"))).toBe(
      true
    )
  })

  it("ships cover, portraits and rink art", () => {
    const work = getWork("beartown")!
    const world = getWorld("beartown")!
    expect(work.coverSrc).toMatch(/covers\/beartown/)
    expect(world.atmosphere?.imageSrc).toMatch(/atmospheres\/beartown/)
    expect(world.characters.length).toBeGreaterThanOrEqual(12)
    expect(world.characters.map((c) => c.id)).toEqual(
      expect.arrayContaining([
        "maya",
        "peter",
        "kira",
        "leo",
        "ana",
        "kevin",
        "benji",
        "amsa",
        "sune",
        "david",
        "ramona",
        "fatima",
      ])
    )
    expect(world.characters.every((c) => c.portrait?.imageSrc)).toBe(true)
    expect(world.characters.find((c) => c.id === "benji")?.portrait?.description).toMatch(
      /красив/i
    )
    expect(world.characters.find((c) => c.id === "ana")?.name).toBe("Ана")
    expect(world.places.every((p) => p.imageSrc)).toBe(true)
    expect(world.places.find((p) => p.id === "rink")?.imageSrc).toBeTruthy()
  })
})
