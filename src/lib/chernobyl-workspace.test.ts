import { describe, expect, it } from "vitest"
import {
  canOpenChernobylQuiz,
  chernobylCompletedBookmark,
  chernobylEpisodeBookmark,
  hasChernobylEpisodeProgress,
  resolveChernobylSeriesSection,
} from "@/lib/chernobyl-workspace"

describe("chernobyl workspace helpers", () => {
  it("maps legacy tabs into four sections", () => {
    expect(resolveChernobylSeriesSection("guide")).toBe("about")
    expect(resolveChernobylSeriesSection("cast")).toBe("world")
    expect(resolveChernobylSeriesSection("atlas")).toBe("world")
    expect(resolveChernobylSeriesSection("confusion")).toBe("discuss")
    expect(resolveChernobylSeriesSection("quiz")).toBe("discuss")
    expect(resolveChernobylSeriesSection("diary")).toBe("records")
  })

  it("opens quiz only from episode 5 onward", () => {
    expect(canOpenChernobylQuiz(chernobylEpisodeBookmark(4))).toBe(false)
    expect(canOpenChernobylQuiz(chernobylEpisodeBookmark(5))).toBe(true)
    expect(canOpenChernobylQuiz(chernobylCompletedBookmark())).toBe(true)
    expect(
      canOpenChernobylQuiz({ kind: "episode", season: 1, episode: 5, label: "любой label" })
    ).toBe(true)
  })

  it("treats completed bookmark as S01E05 without requiring a magic label", () => {
    const done = chernobylCompletedBookmark()
    expect(done.kind).toBe("episode")
    if (done.kind === "episode") {
      expect(done.season).toBe(1)
      expect(done.episode).toBe(5)
    }
    expect(hasChernobylEpisodeProgress(chernobylEpisodeBookmark(1))).toBe(true)
    expect(hasChernobylEpisodeProgress({ kind: "timecode", seconds: 0, label: "Начало" })).toBe(
      false
    )
  })
})
