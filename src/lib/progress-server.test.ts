import { describe, expect, it } from "vitest"
import {
  normalizeAppStage,
  normalizeBookmarkForWork,
} from "@/lib/progress-server"

describe("normalizeBookmarkForWork", () => {
  it("accepts known Master and Margarita chapters", () => {
    const bookmark = normalizeBookmarkForWork("master-and-margarita", {
      kind: "chapter",
      index: 1,
      label: "wrong",
    })
    expect(bookmark?.kind).toBe("chapter")
    if (bookmark?.kind === "chapter") {
      expect(bookmark.index).toBe(1)
      expect(bookmark.label.length).toBeGreaterThan(0)
    }
  })

  it("rejects chapter beyond curated guides", () => {
    expect(
      normalizeBookmarkForWork("master-and-margarita", {
        kind: "chapter",
        index: 999,
        label: "Глава 999",
      })
    ).toBeNull()
  })

  it("rejects mismatched kind for books", () => {
    expect(
      normalizeBookmarkForWork("master-and-margarita", {
        kind: "episode",
        season: 1,
        episode: 1,
        label: "S01E01",
      })
    ).toBeNull()
  })

  it("normalizes app stage for preview isolation", () => {
    expect(normalizeAppStage("preview")).toBe("preview")
    expect(normalizeAppStage("production")).toBe("production")
    expect(normalizeAppStage("other")).toBe("production")
  })
})
