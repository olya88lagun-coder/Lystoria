import { describe, expect, it } from "vitest"
import { buildWorldPayload } from "@/lib/world-payload"
import {
  canOpenSeriesQuiz,
  getSeriesShell,
  isActiveInSeriesSeason,
  seriesEpisodeBookmark,
} from "@/lib/series-shell"
import { getUnlockedWorld, getWorld, getWork } from "@/lib/worlds"
import { catalogEntries } from "@/lib/catalog"
import { existsSync } from "node:fs"
import { join } from "node:path"

const ep = (season: number, episode: number) => ({
  kind: "episode" as const,
  season,
  episode,
  label: `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`,
})

describe("severance series world", () => {
  it("registers work, shell and nineteen episode guides", () => {
    const work = getWork("severance")
    expect(work?.hasWorld).toBe(true)
    const shell = getSeriesShell("severance")!
    expect(shell.progressProfile).toBe("longRunning")
    expect(shell.quizGate).toBe("endOfSeason")
    expect(shell.seasons.map((s) => s.episodeCount)).toEqual([9, 10])
    expect(getWorld("severance")?.episodeGuides).toHaveLength(19)
  })

  it("unlocks S1 materials before S2 and gates quizzes per season", () => {
    const shell = getSeriesShell("severance")!
    const early = getUnlockedWorld("severance", ep(1, 1))
    expect(early.characters.some((c) => c.id === "drummond")).toBe(false)
    expect(early.characters.some((c) => c.id === "huang")).toBe(false)
    expect(early.characters.some((c) => c.id === "helena")).toBe(false)
    expect(early.characters.some((c) => c.id === "mark")).toBe(true)
    const openS2 = getUnlockedWorld("severance", ep(2, 1))
    expect(openS2.characters.some((c) => c.id === "huang")).toBe(true)
    expect(openS2.characters.some((c) => c.id === "helena")).toBe(true)
    expect(openS2.characters.some((c) => c.id === "gemma")).toBe(false)
    expect(openS2.characters.some((c) => c.id === "lorne")).toBe(false)
    const midS2 = getUnlockedWorld("severance", ep(2, 5))
    expect(midS2.places.some((p) => p.id === "woe-hollow")).toBe(true)
    expect(midS2.characters.some((c) => c.id === "gemma")).toBe(true)
    expect(midS2.characters.some((c) => c.id === "lorne")).toBe(true)
    expect(canOpenSeriesQuiz(shell, ep(1, 9))).toBe(true)
    expect(canOpenSeriesQuiz(shell, ep(2, 5))).toBe(false)
    expect(canOpenSeriesQuiz(shell, ep(2, 10))).toBe(true)
    expect(canOpenSeriesQuiz(shell, seriesEpisodeBookmark(shell, 8, 1))).toBe(false)
  })

  it("keeps continuing S1 cast and places on the season-2 path", () => {
    const world = getWorld("severance")!
    const mark = world.characters.find((c) => c.id === "mark")!
    const huang = world.characters.find((c) => c.id === "huang")!
    expect(mark.seasons).toEqual([1, 2])
    expect(isActiveInSeriesSeason(mark.unlockedAt, 2, mark.seasons)).toBe(true)
    expect(isActiveInSeriesSeason(huang.unlockedAt, 1, huang.seasons)).toBe(false)
    expect(isActiveInSeriesSeason(huang.unlockedAt, 2, huang.seasons)).toBe(true)
    const mdr = world.places.find((p) => p.id === "mdr-floor")!
    expect(isActiveInSeriesSeason(mdr.unlockedAt, 2, mdr.seasons)).toBe(true)
    const season2Cast = world.characters.filter((c) =>
      isActiveInSeriesSeason(c.unlockedAt, 2, c.seasons)
    )
    expect(season2Cast.map((c) => c.id)).toEqual(
      expect.arrayContaining(["mark", "helly", "milchick", "huang", "helena", "lorne"])
    )
    expect(season2Cast.some((c) => c.id === "huang")).toBe(true)
  })

  it("redacts seasonal quizzes onto understandingCheck", () => {
    const s1 = buildWorldPayload("severance", ep(1, 9), {
      severance: { access: "owned", source: "personal-beta" },
    })
    expect(s1.world?.understandingCheck?.questions).toHaveLength(6)
    expect(s1.world?.understandingCheck?.questions[0]?.id.startsWith("s1-")).toBe(true)

    const mid = buildWorldPayload("severance", ep(2, 5), {
      severance: { access: "owned", source: "personal-beta" },
    })
    expect(mid.world?.understandingCheck).toBeUndefined()

    const s2 = buildWorldPayload("severance", ep(2, 10), {
      severance: { access: "owned", source: "personal-beta" },
    })
    expect(s2.world?.understandingCheck?.questions[0]?.id.startsWith("s2-")).toBe(true)
  })

  it("keeps catalog partial until publish and lists series materials", () => {
    const entry = catalogEntries().find((item) => item.workId === "severance")
    expect(entry?.worldReadiness).toBe("partial")
    expect(entry?.materials).toEqual(
      expect.arrayContaining(["Идея и создание", "Проверка понимания", "Этаж · снаружи · компания"])
    )
  })

  it("ships atmosphere portraits and place files on disk", () => {
    const world = getWorld("severance")!
    const mediaRoot = join(process.cwd(), "content/media")
    const paths = [
      world.atmosphere!.imageSrc,
      world.silhouetteSrc!,
      world.placeFogSrc!,
      ...world.characters.map((c) => c.portrait!.imageSrc!),
      ...world.places.map((p) => p.imageSrc!),
      "/places/severance/season-1.jpg",
      "/places/severance/season-2.jpg",
    ]
    for (const src of paths) {
      expect(src).toBeTruthy()
      expect(existsSync(join(mediaRoot, src!.replace(/^\//, ""))), src).toBe(true)
    }
  })
})
