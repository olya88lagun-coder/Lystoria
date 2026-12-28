import { describe, expect, it } from "vitest"
import { readingProgress } from "./reading-progress"

describe("readingProgress", () => {
  it("keeps chapter 24 as a bookmark and ends Beartown at 50", () => {
    expect(
      readingProgress("beartown", { kind: "chapter", index: 24, label: "" })
        .percent
    ).toBe(48)
    expect(readingProgress("beartown", { kind: "chapter", index: 50, label: "" }))
      .toEqual({ current: 50, total: 50, percent: 100 })
  })
  it("does not invent progress for an unopened book", () => {
    expect(
      readingProgress("master-and-margarita", {
        kind: "chapter",
        index: 0,
        label: "Начало",
      }).percent
    ).toBe(0)
  })
  it("bounds book progress and keeps real chapter totals", () => {
    expect(
      readingProgress("master-and-margarita", {
        kind: "chapter",
        index: 16,
        label: "",
      }).percent
    ).toBe(48)
    expect(
      readingProgress("little-prince", {
        kind: "chapter",
        index: 99,
        label: "",
      }).percent
    ).toBe(100)
  })
  it("counts completed seasons before the current episode", () => {
    const result = readingProgress("friends", {
      kind: "episode",
      season: 2,
      episode: 1,
      label: "",
    })
    expect(result.current).toBe(25)
    expect(result.total).toBe(97)
  })
})
