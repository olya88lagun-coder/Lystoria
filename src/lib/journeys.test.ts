import { describe, expect, it } from "vitest"
import { visitedJourneys } from "./journeys"
import type { WorkProgress } from "./types"

const progress: Record<string, WorkProgress> = {
  "master-and-margarita": {
    workId: "master-and-margarita",
    bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  friends: {
    workId: "friends",
    bookmark: { kind: "episode", season: 1, episode: 1, label: "S01E01" },
  },
}

describe("visitedJourneys", () => {
  it("does not invent journeys for an empty library", () => {
    expect(visitedJourneys({}, () => true)).toEqual([])
  })
  it("shows only places reached before the bookmark", () => {
    expect(visitedJourneys(progress, () => true).map((p) => p.id)).toEqual([
      "moscow",
      "new-york",
    ])
    const later = {
      ...progress,
      "master-and-margarita": {
        ...progress["master-and-margarita"],
        bookmark: { kind: "chapter" as const, index: 2, label: "" },
      },
    }
    expect(
      visitedJourneys(later, () => true).some((p) => p.id === "jerusalem")
    ).toBe(true)
    expect(
      visitedJourneys(progress, () => true).some((p) => p.id === "jerusalem")
    ).toBe(false)
  })
  it("excludes worlds without access", () => {
    expect(visitedJourneys(progress, () => false)).toEqual([])
  })
  it("filters by format and records setting rather than author country", () => {
    const result = visitedJourneys(progress, () => true, "series")
    expect(result.map((p) => p.id)).toEqual(["new-york"])
    expect(result[0].country).toBe("США")
  })
})
