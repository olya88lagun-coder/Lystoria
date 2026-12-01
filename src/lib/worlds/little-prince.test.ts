import { describe, expect, it } from "vitest"
import { companionPrompts } from "@/lib/work-prompts"
import { getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"

const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })

describe("Little Prince closed world", () => {
  it("marks Маленький принц as a free book closed world", () => {
    const work = getWork("little-prince")
    const world = getWorld("little-prince")
    expect(work?.title).toBe("Маленький принц")
    expect(work?.kind).toBe("book")
    expect(work?.hasWorld).toBe(true)
    expect(work?.coverSrc).toMatch(/covers\/little-prince/)
    expect(world?.chapterGuides?.length).toBe(27)
    expect(world?.timeline.length).toBeGreaterThanOrEqual(10)
    expect(world?.confusionNodes.length).toBeGreaterThanOrEqual(6)
    expect(world?.atmosphere?.imageSrc).toMatch(/atmospheres\/little-prince/)
  })

  it("keeps the fox and well locked before their chapters", () => {
    const early = getUnlockedWorld("little-prince", ch(2))
    expect(early.characters.some((c) => c.id === "prince")).toBe(true)
    expect(early.characters.some((c) => c.id === "fox")).toBe(false)
    expect(early.places.some((p) => p.id === "well")).toBe(false)
    expect(early.confusionNodes.some((n) => n.id === "what-is-tame")).toBe(
      false
    )

    const mid = getUnlockedWorld("little-prince", ch(21))
    expect(mid.characters.some((c) => c.id === "fox")).toBe(true)
    expect(mid.confusionNodes.some((n) => n.id === "what-is-tame")).toBe(true)
    expect(mid.places.some((p) => p.id === "well")).toBe(false)

    const late = getUnlockedWorld("little-prince", ch(24))
    expect(late.places.some((p) => p.id === "well")).toBe(true)
  })

  it("serves Little Prince companion chips by chapter", () => {
    const work = getWork("little-prince")!
    const prompts = companionPrompts(work, ch(21))
    expect(
      prompts.some((p) => p.includes("приручить") || p.includes("розе"))
    ).toBe(true)
  })

  it("ships portraits and atlas art for every character and place", () => {
    const world = getWorld("little-prince")!
    expect(world.characters.length).toBeGreaterThanOrEqual(11)
    expect(world.characters.map((c) => c.id)).toEqual(
      expect.arrayContaining([
        "pilot",
        "prince",
        "rose",
        "king",
        "fox",
        "snake",
        "lamplighter",
      ])
    )
    expect(world.characters.every((c) => c.portrait?.imageSrc)).toBe(true)
    expect(world.places.every((p) => p.imageSrc)).toBe(true)
    expect(world.places.find((p) => p.id === "b612")?.imageSrc).toBeTruthy()
  })
})
