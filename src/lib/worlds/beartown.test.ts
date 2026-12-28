import { describe, expect, it } from "vitest"
import { companionPrompts } from "@/lib/work-prompts"
import { getClassicEducation, getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"
import { readingEdition } from "@/lib/reading-editions"
import { buildWorldPayload } from "@/lib/world-payload"

const id = "beartown"
const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const payload = (index: number) =>
  buildWorldPayload(id, ch(index), { [id]: { access: "owned", source: "test" } })

describe("Beartown closed world", () => {
  it("marks Медвежий угол as a dense book closed world", () => {
    const work = getWork("beartown")
    const world = getWorld("beartown")
    expect(work?.title).toBe("Медвежий угол")
    expect(work?.kind).toBe("book")
    expect(work?.hasWorld).toBe(true)
    expect(world?.chapterGuides?.length).toBe(50)
    expect(world?.timeline.length).toBeGreaterThanOrEqual(12)
    expect(world?.confusionNodes.length).toBeGreaterThanOrEqual(6)
    expect(world?.placeFogSrc).toMatch(/atmospheres\/beartown/)
  })

  it("unlocks club pressure before the night fracture", () => {
    const early = getUnlockedWorld("beartown", ch(3))
    expect(early.confusionNodes.some((n) => n.id === "why-hockey")).toBe(true)
    expect(early.confusionNodes.some((n) => n.id === "what-happened-night")).toBe(
      false
    )
    const before = payload(21).unlocked
    expect(before.timeline.some((t) => t.id === "fracture")).toBe(false)
    expect(before.confusionNodes.some((n) => n.id === "what-happened-night")).toBe(false)
    const mid = getUnlockedWorld("beartown", ch(22))
    expect(mid.confusionNodes.some((n) => n.id === "what-happened-night")).toBe(
      true
    )
    expect(mid.timeline.some((t) => t.id === "fracture")).toBe(true)
  })

  it("reveals one guide per chapter and hides both quizzes before the end", () => {
    const guides = getWorld(id)!.chapterGuides!
    expect(guides.map((g) => g.index)).toEqual(
      Array.from({ length: 50 }, (_, i) => i + 1)
    )
    for (let n = 0; n <= 50; n++) {
      const data = payload(n)
      expect(data.chapterGuides.filter((g) => g.hint)).toHaveLength(n)
      if (n < 50) {
        expect(data.chapterGuides[n].label).toBe(`Глава ${n + 1}`)
      }
      expect(Boolean(data.world?.understandingCheck)).toBe(n === 50)
      expect(Boolean(data.education?.quiz)).toBe(n === 50)
    }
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
      /кудри/i
    )
    expect(world.characters.find((c) => c.id === "ana")?.name).toBe("Ана")
    expect(world.places.every((p) => p.imageSrc)).toBe(true)
    expect(world.places.find((p) => p.id === "rink")?.imageSrc).toBeTruthy()
  })

  it("opens mixed understanding and school education only at the finale", () => {
    expect(readingEdition(id).quizMode).toBe("mixed")
    expect(payload(49).world?.understandingCheck).toBeUndefined()
    expect(payload(50).world?.understandingCheck?.questions).toHaveLength(6)
    const questions = payload(50).world!.understandingCheck!.questions
    expect(questions.filter((q) => q.kind === "observation")).toHaveLength(4)
    expect(questions.filter((q) => q.kind === "reflection")).toHaveLength(2)
    for (const q of questions) {
      expect(payload(50).unlocked.confusionNodes.some((n) => n.id === q.topicId)).toBe(true)
    }
    const edu = getClassicEducation(id)!
    expect(edu.glossary.length).toBeGreaterThanOrEqual(12)
    expect(edu.quiz?.questions).toHaveLength(8)
    expect(payload(50).education?.quiz?.questions).toHaveLength(8)
    expect(payload(1).education?.quiz).toBeNull()
    const byId = Object.fromEntries(getWorld(id)!.places.map((p) => [p.id, p.map]))
    expect(byId.rink).toEqual({ x: 38, y: 22 })
    expect(byId["bear-bar"]).toEqual({ x: 45, y: 48 })
    expect(byId["club-office"]).toEqual({ x: 74, y: 44 })
    expect(byId["main-street"]).toEqual({ x: 26, y: 68 })
    expect(byId["andersson-house"]).toEqual({ x: 66, y: 76 })
    expect(byId["forest-road"]).toEqual({ x: 82, y: 28 })
  })
})
