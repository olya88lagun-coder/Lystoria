import { describe, expect, it } from "vitest"
import { getClassicEducation, getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"
import { readingEdition } from "@/lib/reading-editions"
import { buildWorldPayload } from "@/lib/world-payload"

const id = "pride-and-prejudice"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const payload = (index: number) =>
  buildWorldPayload(id, ch(index), { [id]: { access: "owned", source: "test" } })

describe("Pride and Prejudice reading edition", () => {
  it("has 61 selectable chapters in three volumes", () => {
    expect(getWork(id)?.hasWorld).toBe(true)
    expect(getWorld(id)?.chapterGuides).toHaveLength(61)
    expect(readingEdition(id).groups.map(g => [g.start, g.end])).toEqual([[1, 23], [24, 42], [43, 61]])
  })

  it("keeps later people, places and interpretations behind the reader's bookmark", () => {
    const early = getUnlockedWorld(id, ch(3))
    expect(early.characters.some(c => c.id === "darcy")).toBe(true)
    expect(early.places.some(p => p.id === "pemberley")).toBe(false)
    expect(early.confusionNodes.some(n => n.id === "letter-reading")).toBe(false)
    const later = getUnlockedWorld(id, ch(43))
    expect(later.places.some(p => p.id === "pemberley")).toBe(true)
    expect(later.confusionNodes.some(n => n.id === "letter-reading")).toBe(true)
  })

  it("keeps the reading guide and reveals in chapter order", () => {
    const world = getWorld(id)!
    expect(new Set(world.chapterGuides?.map(g => g.hint)).size).toBe(61)
    expect(world.characters).toHaveLength(16)
    expect(getUnlockedWorld(id, ch(6)).confusionNodes.some(n => n.id === "inheritance")).toBe(false)
    expect(getUnlockedWorld(id, ch(7)).confusionNodes.some(n => n.id === "inheritance")).toBe(true)
    expect(getUnlockedWorld(id, ch(27)).places.some(p => p.id === "hunsford")).toBe(false)
    expect(getUnlockedWorld(id, ch(28)).places.some(p => p.id === "hunsford")).toBe(true)
    expect(readingEdition(id).chapterCovers?.map(c => c.index)).toEqual([1, 3, 34, 43, 58])
    expect(getUnlockedWorld(id, ch(57)).timeline.some(t => t.id === "open-talk")).toBe(false)
    expect(getUnlockedWorld(id, ch(58)).timeline.some(t => t.id === "open-talk")).toBe(true)
    for (let i = 1; i <= 61; i++) {
      const current = getUnlockedWorld(id, ch(i))
      const cast = new Set(current.characters.map(c => c.id))
      for (const link of world.relations) {
        if (link.unlockedAt.kind !== "chapter" || link.unlockedAt.index > i) continue
        expect(cast.has(link.from) && cast.has(link.to)).toBe(true)
      }
    }
  })

  it("links portraits and chapter scenes to artwork", () => {
    const world = getWorld(id)!
    expect(world.characters.every(c => c.portrait?.imageSrc?.endsWith(".png"))).toBe(true)
    expect(readingEdition(id).chapterCovers).toHaveLength(5)
  })

  it("opens mixed understanding and school education only at the finale", () => {
    expect(readingEdition(id).quizMode).toBe("mixed")
    expect(payload(60).world?.understandingCheck).toBeUndefined()
    expect(payload(61).world?.understandingCheck?.questions).toHaveLength(6)
    const questions = payload(61).world!.understandingCheck!.questions
    expect(questions.filter(q => q.kind === "observation")).toHaveLength(4)
    expect(questions.filter(q => q.kind === "reflection")).toHaveLength(2)
    for (const q of questions) {
      expect(payload(61).unlocked.confusionNodes.some(n => n.id === q.topicId)).toBe(true)
    }
    const edu = getClassicEducation(id)!
    expect(edu.glossary.length).toBeGreaterThanOrEqual(12)
    expect(edu.quiz?.questions).toHaveLength(8)
    expect(payload(61).education?.quiz?.questions).toHaveLength(8)
    expect(payload(1).education?.quiz).toBeNull()
    const byId = Object.fromEntries(getWorld(id)!.places.map(p => [p.id, p.map]))
    expect(byId.longbourn).toEqual({ x: 14, y: 18 })
    expect(byId.meryton).toEqual({ x: 16, y: 48 })
    expect(byId.netherfield).toEqual({ x: 52, y: 19 })
    expect(byId.hunsford).toEqual({ x: 61, y: 40 })
    expect(byId.rosings).toEqual({ x: 86, y: 19 })
    expect(byId.pemberley).toEqual({ x: 69, y: 62 })
  })
})
