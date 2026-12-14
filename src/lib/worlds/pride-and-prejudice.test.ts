import { describe, expect, it } from "vitest"
import { getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"
import { readingEdition } from "@/lib/reading-editions"

const ch = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })

describe("Pride and Prejudice reading edition", () => {
  it("has 61 selectable chapters in three volumes", () => {
    expect(getWork("pride-and-prejudice")?.hasWorld).toBe(true)
    expect(getWorld("pride-and-prejudice")?.chapterGuides).toHaveLength(61)
    expect(readingEdition("pride-and-prejudice").groups.map(g => [g.start, g.end])).toEqual([[1, 23], [24, 42], [43, 61]])
  })

  it("keeps later people, places and interpretations behind the reader's bookmark", () => {
    const early = getUnlockedWorld("pride-and-prejudice", ch(3))
    expect(early.characters.some(c => c.id === "darcy")).toBe(true)
    expect(early.places.some(p => p.id === "pemberley")).toBe(false)
    expect(early.confusionNodes.some(n => n.id === "letter-reading")).toBe(false)
    const later = getUnlockedWorld("pride-and-prejudice", ch(43))
    expect(later.places.some(p => p.id === "pemberley")).toBe(true)
    expect(later.confusionNodes.some(n => n.id === "letter-reading")).toBe(true)
  })

  it("links portraits and chapter scenes to artwork", () => {
    const world = getWorld("pride-and-prejudice")!
    expect(world.characters.every(c => c.portrait?.imageSrc?.endsWith(".png"))).toBe(true)
    expect(readingEdition("pride-and-prejudice").chapterCovers).toHaveLength(5)
  })
})
