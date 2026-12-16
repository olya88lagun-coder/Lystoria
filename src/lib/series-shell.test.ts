import { describe, expect, it } from "vitest"
import {
  canOpenSeriesQuiz,
  getSeriesShell,
  hasSeriesEpisodeProgress,
  resolveSeriesSection,
  selectSeriesUnderstandingCheck,
  seriesAxesPhrase,
  seriesCompletedBookmark,
  seriesEpisodeBookmark,
  seriesEpisodeFromBookmark,
  seriesSeasonCompletedBookmark,
  seriesSeasonCompletedLabel,
  isActiveInSeriesSeason,
  isSeriesSeasonBoundary,
  seriesShellSections,
} from "@/lib/series-shell"
import type { UnderstandingQuestion, World } from "@/lib/types"

describe("series shell contract", () => {
  const shell = getSeriesShell("chernobyl")!

  it("registers Chernobyl as closedMini reference with four sections", () => {
    expect(shell.progressProfile).toBe("closedMini")
    expect(shell.quizGate).toBe("endOfSeries")
    expect(shell.seasons).toEqual([{ season: 1, episodeCount: 5, title: "Мини-сериал" }])
    expect(seriesShellSections.map((s) => s.id)).toEqual([
      "about",
      "world",
      "discuss",
      "records",
    ])
    expect(shell.about.still?.imageSrc).toMatch(/reactor-roof/)
    expect(shell.about.makingOf?.facts).toHaveLength(3)
    expect(shell.worldAxes.map((a) => a.id)).toEqual(["plant", "pripyat", "power"])
    expect(shell.about.credits?.years).toBe("2019")
    expect(shell.about.credits?.creator).toMatch(/Мейзин/)
    expect(shell.about.credits?.cast).toHaveLength(5)
    expect(shell.about.credits?.cast[0]).toEqual({
      actor: "Джаред Харрис",
      role: "Валерий Легасов",
    })
    expect(shell.floorPlanSrc).toBe("/places/chernobyl/floor-plan.jpg")
    expect("episodeChips" in shell.about).toBe(false)
  })

  it("maps Prestige-like tab aliases", () => {
    expect(resolveSeriesSection("cast")).toBe("world")
    expect(resolveSeriesSection("quiz")).toBe("discuss")
    expect(resolveSeriesSection("diary")).toBe("records")
  })

  it("gates quiz at end of series for closedMini Chernobyl", () => {
    expect(canOpenSeriesQuiz(shell, seriesEpisodeBookmark(shell, 4))).toBe(false)
    expect(canOpenSeriesQuiz(shell, seriesEpisodeBookmark(shell, 5))).toBe(true)
    expect(canOpenSeriesQuiz(shell, seriesCompletedBookmark(shell))).toBe(true)
    expect(
      canOpenSeriesQuiz(shell, { kind: "episode", season: 1, episode: 5, label: "any" })
    ).toBe(true)
  })

  it("supports longRunning endOfSeason gate without a second registered series", () => {
    const long = {
      ...shell,
      workId: "example-long",
      progressProfile: "longRunning" as const,
      quizGate: "endOfSeason" as const,
      seasons: [
        { season: 1, episodeCount: 10 },
        { season: 2, episodeCount: 8 },
      ],
    }
    expect(
      canOpenSeriesQuiz(long, { kind: "episode", season: 1, episode: 10, label: "S01E10" })
    ).toBe(true)
    expect(
      canOpenSeriesQuiz(long, { kind: "episode", season: 1, episode: 9, label: "S01E09" })
    ).toBe(false)
    expect(
      canOpenSeriesQuiz(long, { kind: "episode", season: 2, episode: 8, label: "S02E08" })
    ).toBe(true)
  })

  it("builds episode progress helpers for Chernobyl", () => {
    expect(hasSeriesEpisodeProgress(shell, seriesEpisodeBookmark(shell, 1))).toBe(true)
    expect(seriesEpisodeFromBookmark(shell, seriesCompletedBookmark(shell))).toBe(5)
    expect(seriesAxesPhrase(shell)).toBe("АЭС / Припять / Власть")
  })

  it("completes a chosen season for longRunning shells", () => {
    const long = {
      ...shell,
      workId: "example-long",
      progressProfile: "longRunning" as const,
      quizGate: "endOfSeason" as const,
      seasons: [
        { season: 1, episodeCount: 9 },
        { season: 2, episodeCount: 10 },
      ],
    }
    expect(seriesSeasonCompletedBookmark(long, 1)).toEqual({
      kind: "episode",
      season: 1,
      episode: 9,
      label: "S01E09",
    })
    const s2 = seriesSeasonCompletedBookmark(long, 2)
    expect(s2.kind).toBe("episode")
    if (s2.kind === "episode") expect(s2.episode).toBe(10)
  })

  it("registers Severance as longRunning endOfSeason shell", () => {
    const severance = getSeriesShell("severance")!
    expect(severance.progressProfile).toBe("longRunning")
    expect(severance.quizGate).toBe("endOfSeason")
    expect(severance.seasons.map((s) => [s.season, s.episodeCount])).toEqual([
      [1, 9],
      [2, 10],
    ])
    expect(severance.skinClass).toBe("severance-series")
    expect(severance.worldAxes.map((a) => a.id)).toEqual(["office", "outside", "company"])
    expect(severance.about.seasons?.map((s) => s.season)).toEqual([1, 2])
    expect(severance.about.seasons?.[0]?.images.length).toBeGreaterThanOrEqual(2)
    expect(severance.seasons.map((s) => s.year)).toEqual([2022, 2025])
    expect(severance.about.credits?.creator).toMatch(/Эриксон/)
    expect(severance.about.credits?.cast.length).toBeGreaterThanOrEqual(4)
    expect(severance.floorPlanSrc).toMatch(/floor-plan/)
    expect(getSeriesShell("chernobyl")?.floorPlanSrc).toBe(
      "/places/chernobyl/floor-plan.jpg"
    )
    expect(severance.copy.placesHeading).toMatch(/этаж/i)
    expect(canOpenSeriesQuiz(severance, seriesEpisodeBookmark(severance, 9, 1))).toBe(true)
    expect(canOpenSeriesQuiz(severance, seriesEpisodeBookmark(severance, 5, 2))).toBe(false)
    expect(canOpenSeriesQuiz(severance, seriesEpisodeBookmark(severance, 10, 2))).toBe(true)
    expect(seriesSeasonCompletedLabel(severance, 1)).toBe("Сезон 1 просмотрен")
    expect(seriesSeasonCompletedLabel(severance, 2)).toBe("Сезон 2 просмотрен")
    expect(
      isSeriesSeasonBoundary(
        { kind: "episode", season: 2, episode: 1, label: "S02E01" },
        1
      )
    ).toBe(false)
    expect(
      isSeriesSeasonBoundary(
        { kind: "episode", season: 2, episode: 1, label: "S02E01" },
        2
      )
    ).toBe(true)
    const markUnlock = { kind: "episode" as const, season: 1, episode: 1, label: "S01E01" }
    expect(isActiveInSeriesSeason(markUnlock, 2)).toBe(false)
    expect(isActiveInSeriesSeason(markUnlock, 2, [1, 2])).toBe(true)
    expect(
      isActiveInSeriesSeason(
        { kind: "episode", season: 2, episode: 1, label: "S02E01" },
        2
      )
    ).toBe(true)
  })

  it("selects per-season understanding checks without spilling S1 quiz into mid-S2", () => {
    const q = (id: string): UnderstandingQuestion => ({
      id,
      title: id,
      topicId: "t",
      kind: "reflection",
      options: [{ id: "a", text: "a", feedback: "f" }],
    })
    const world: Pick<World, "understandingCheck" | "understandingChecks"> = {
      understandingChecks: [
        {
          season: 1,
          unlockedAt: { kind: "episode", season: 1, episode: 9, label: "S01E09" },
          questions: [q("s1")],
        },
        {
          season: 2,
          unlockedAt: { kind: "episode", season: 2, episode: 10, label: "S02E10" },
          questions: [q("s2")],
        },
      ],
    }
    expect(
      selectSeriesUnderstandingCheck(world, {
        kind: "episode",
        season: 1,
        episode: 9,
        label: "S01E09",
      })?.questions[0]?.id
    ).toBe("s1")
    expect(
      selectSeriesUnderstandingCheck(world, {
        kind: "episode",
        season: 2,
        episode: 5,
        label: "S02E05",
      })
    ).toBeUndefined()
    expect(
      selectSeriesUnderstandingCheck(world, {
        kind: "episode",
        season: 2,
        episode: 10,
        label: "S02E10",
      })?.questions[0]?.id
    ).toBe("s2")
  })
})
