import { describe, expect, it } from "vitest"
import { companionPrompts } from "@/lib/work-prompts"
import { buildWorldPayload } from "@/lib/world-payload"
import { readingEdition } from "@/lib/reading-editions"
import { getClassicEducation, getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"

const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const payload = (index: number) =>
  buildWorldPayload("little-prince", ch(index), {
    "little-prince": { access: "owned", source: "test" },
  })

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

  it("opens mixed understanding and school education only at the finale", () => {
    expect(readingEdition("little-prince").quizMode).toBe("mixed")
    expect(payload(26).world?.understandingCheck).toBeUndefined()
    expect(payload(27).world?.understandingCheck?.questions).toHaveLength(6)
    const questions = payload(27).world!.understandingCheck!.questions
    expect(questions.filter((q) => q.kind === "observation")).toHaveLength(4)
    expect(questions.filter((q) => q.kind === "reflection")).toHaveLength(2)
    for (const q of questions) {
      expect(payload(27).unlocked.confusionNodes.some((n) => n.id === q.topicId)).toBe(true)
    }
    const edu = getClassicEducation("little-prince")!
    expect(edu.glossary.length).toBeGreaterThanOrEqual(12)
    expect(edu.quiz?.questions).toHaveLength(8)
    expect(payload(27).education?.quiz?.questions).toHaveLength(8)
    expect(payload(1).education?.quiz).toBeNull()
    const byId = Object.fromEntries(getWorld("little-prince")!.places.map((p) => [p.id, p.map]))
    expect(byId.desert).toEqual({ x: 22, y: 72 })
    expect(byId.b612).toEqual({ x: 12, y: 22 })
    expect(byId["king-asteroid"]).toEqual({ x: 32, y: 18 })
    expect(byId["rose-garden"]).toEqual({ x: 48, y: 68 })
    expect(byId["wheat-field"]).toEqual({ x: 68, y: 72 })
    expect(byId.well).toEqual({ x: 86, y: 78 })
  })
})
