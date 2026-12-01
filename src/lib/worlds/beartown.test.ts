import { describe, expect, it } from "vitest"
import { companionPrompts } from "@/lib/work-prompts"
import { getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"

const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })

describe("Beartown closed world", () => {
  it("marks Медвежий угол as a book closed world", () => {
    const work = getWork("beartown")
    expect(work?.title).toBe("Медвежий угол")
    expect(work?.kind).toBe("book")
    expect(work?.hasWorld).toBe(true)
    expect(getWorld("beartown")?.chapterGuides?.length).toBeGreaterThan(5)
  })

  it("unlocks club pressure before the night fracture", () => {
    const early = getUnlockedWorld("beartown", ch(2))
    expect(early.confusionNodes.some((n) => n.id === "why-hockey")).toBe(true)
    expect(early.confusionNodes.some((n) => n.id === "what-happened-night")).toBe(
      false
    )
  })

  it("serves Beartown companion chips by chapter", () => {
    const work = getWork("beartown")!
    const prompts = companionPrompts(work, ch(5))
    expect(prompts.some((p) => p.includes("Кевин") || p.includes("Амат"))).toBe(
      true
    )
  })
})
