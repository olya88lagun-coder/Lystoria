import { describe, expect, it } from "vitest"
import { companionPrompts, confusionPrompts } from "@/lib/work-prompts"
import { getWork } from "@/lib/works"

const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })

describe("MiM prompts", () => {
  it("uses book-specific companion chips after chapter 1", () => {
    const work = getWork("master-and-margarita")!
    const prompts = companionPrompts(work, ch(1))
    expect(prompts.some((p) => p.includes("Воланд"))).toBe(true)
  })

  it("surfaces curated confusion nodes when unlocked", () => {
    const work = getWork("master-and-margarita")!
    const prompts = confusionPrompts(work, ch(2))
    expect(prompts).toEqual(
      expect.arrayContaining(["Кто такой Воланд?", "Как связаны Москва и Пилат?"])
    )
  })
})
