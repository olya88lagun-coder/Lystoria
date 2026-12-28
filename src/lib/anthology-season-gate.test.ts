import { describe, expect, it } from "vitest"
import { buildWorldPayload } from "@/lib/world-payload"
import {
  filterSeriesConfusionForSeason,
  filterSeriesGuidesForSeason,
  getSeriesShell,
} from "@/lib/series-shell"

const grant = {
  "true-detective": { access: "owned" as const, source: "personal-beta" as const },
}

const ep = (season: number, episode: number) => ({
  kind: "episode" as const,
  season,
  episode,
  label: `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`,
})

describe("anthology season gate", () => {
  it("drops season-1 Carcosa confusion from an S02E04 path and keeps it on the season-1 path", () => {
    const shell = getSeriesShell("true-detective")!
    const payload = buildWorldPayload("true-detective", ep(2, 4), grant)
    const nodes = payload.world?.confusionNodes ?? []
    const guides = payload.episodeGuides

    const onTwo = filterSeriesConfusionForSeason(shell.progressProfile, nodes, 2)
    expect(onTwo.map((node) => node.id)).not.toContain("s1-green-ears")
    expect(onTwo.map((node) => node.id)).not.toContain("s1-carcosa-light")
    expect(onTwo.map((node) => node.id)).toContain("s2-shootout-form")
    expect(onTwo.some((node) => node.id === "s2-other-lives")).toBe(false)
    expect(onTwo.map((node) => node.summary ?? "").join("\n")).not.toMatch(/Каркоз|Чилдресс/)

    expect(filterSeriesConfusionForSeason(shell.progressProfile, nodes, 1)).toEqual([])
    expect(filterSeriesGuidesForSeason(shell.progressProfile, guides, 1)).toEqual([])
    const first = buildWorldPayload("true-detective", ep(1, 8), grant)
    const onOne = filterSeriesConfusionForSeason(shell.progressProfile, first.world!.confusionNodes, 1)
    expect(onOne.map((node) => node.id)).toContain("s1-green-ears")
    expect(onOne.map((node) => node.id)).toContain("s1-carcosa-light")
    expect(onOne.map((node) => node.summary ?? "").join("\n")).toMatch(/Каркоз/)
    expect(onOne.map((node) => node.summary ?? "").join("\n")).toMatch(/Чилдресс/)
    expect(onOne.some((node) => node.id.startsWith("s2-"))).toBe(false)

    const guidesTwo = filterSeriesGuidesForSeason(shell.progressProfile, guides, 2)
    expect(guidesTwo.some((guide) => guide.season === 1)).toBe(false)
    expect(guidesTwo.find((guide) => guide.episode === 8)?.hint ?? "").toBe("")
    expect(guidesTwo.find((guide) => guide.episode === 4)?.hint.length).toBeGreaterThan(20)

    const guidesOne = filterSeriesGuidesForSeason(shell.progressProfile, first.episodeGuides, 1)
    expect(guidesOne.find((guide) => guide.episode === 8)?.hint).toMatch(/Каркоз/)
    expect(guidesOne.some((guide) => guide.season === 2)).toBe(false)
  })

  it("leaves long-running and closed-mini lists unsplit", () => {
    const nodes = [
      { id: "s1", unlockedAt: ep(1, 9) },
      { id: "s2", unlockedAt: ep(2, 1) },
    ]
    expect(filterSeriesConfusionForSeason("longRunning", nodes, 2).map((node) => node.id)).toEqual([
      "s1",
      "s2",
    ])
    expect(filterSeriesConfusionForSeason("closedMini", nodes, 1).map((node) => node.id)).toEqual([
      "s1",
      "s2",
    ])
    const guides = [
      { season: 1, episode: 1, label: "S01E01", hint: "early" },
      { season: 2, episode: 1, label: "S02E01", hint: "later" },
    ]
    expect(filterSeriesGuidesForSeason("longRunning", guides, 2)).toEqual(guides)
  })
})
