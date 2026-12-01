import { describe, expect, it } from "vitest"
import { getUnlockedWorld, getWorld, getWork } from "@/lib/worlds"
import { works } from "@/lib/works"

describe("works catalog", () => {
  it("includes Master and Margarita with hasWorld", () => {
    const work = getWork("master-and-margarita")
    expect(work).toBeDefined()
    expect(work?.hasWorld).toBe(true)
    expect(work?.kind).toBe("book")
  })

  it("includes thin film without world and keeps at least one thin title", () => {
    const thin = works.filter((w) => !w.hasWorld)
    expect(thin.some((w) => w.kind === "film")).toBe(true)
    expect(thin.length).toBeGreaterThan(0)
    expect(getWorld(thin[0]!.id)).toBeUndefined()
  })
})

describe("getUnlockedWorld", () => {
  it("hides later Master and Margarita characters before early chapters", () => {
    const early = { kind: "chapter" as const, index: 1, label: "Глава 1" }
    const view = getUnlockedWorld("master-and-margarita", early)
    expect(view.characters.some((c) => c.id === "woland")).toBe(true)
    expect(view.characters.some((c) => c.id === "margarita")).toBe(false)
  })

  it("filters places and confusion nodes by bookmark", () => {
    const ch2 = { kind: "chapter" as const, index: 2, label: "Глава 2" }
    const view = getUnlockedWorld("master-and-margarita", ch2)
    expect(view.places.some((p) => p.id === "patriarch-ponds")).toBe(true)
    expect(view.places.some((p) => p.id === "variety-theatre")).toBe(false)
    expect(view.confusionNodes.some((n) => n.id === "who-is-woland")).toBe(true)
    expect(view.confusionNodes.some((n) => n.id === "apartment-mystery")).toBe(false)
  })

  it("returns chapter guides only up to bookmark", () => {
    const early = { kind: "chapter" as const, index: 1, label: "Глава 1" }
    const view = getUnlockedWorld("master-and-margarita", early)
    expect(view.chapterGuides?.length).toBe(1)
    expect(view.chapterGuides?.[0]?.index).toBe(1)
  })
})