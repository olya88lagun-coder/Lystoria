import { describe, expect, it } from "vitest"
import { getSeriesShell } from "@/lib/series-shell"
import { getWorld } from "@/lib/worlds"
import { redactEpisodeGuides } from "@/lib/guide-redact"

describe("Severance episode path data", () => {
  it("exposes season years and credits for About aside", () => {
    const shell = getSeriesShell("severance")!
    expect(shell.seasons.map((s) => [s.season, s.year])).toEqual([
      [1, 2022],
      [2, 2025],
    ])
    expect(shell.about.credits?.years).toMatch(/2022/)
    expect(shell.about.credits?.cast.some((c) => /Скаут/.test(c.role))).toBe(true)
  })

  it("keeps locked episode titles but clears hints for the path list", () => {
    const guides = getWorld("severance")!.episodeGuides!
    const redacted = redactEpisodeGuides(guides, {
      kind: "episode",
      season: 1,
      episode: 1,
      label: "S01E01",
    })
    expect(redacted.find((g) => g.episode === 1 && g.season === 1)?.hint.length).toBeGreaterThan(0)
    expect(redacted.find((g) => g.episode === 9 && g.season === 1)?.hint).toBe("")
    expect(redacted.find((g) => g.episode === 9 && g.season === 1)?.label).toMatch(/S01E09/)
  })

  it("places Severance map pins in distinct zones without stacking", () => {
    const places = getWorld("severance")!.places
    const points = places
      .filter((place) => place.map)
      .map((place) => [place.id, place.map!.x, place.map!.y] as const)
    expect(points.length).toBeGreaterThanOrEqual(6)
    for (const [id, x, y] of points) {
      expect(x, id).toBeGreaterThan(5)
      expect(x, id).toBeLessThan(95)
      expect(y, id).toBeGreaterThan(10)
      expect(y, id).toBeLessThan(92)
    }
    const mdr = places.find((p) => p.id === "mdr-floor")!.map!
    const exportHall = places.find((p) => p.id === "export-hall")!.map!
    expect(Math.hypot(mdr.x - exportHall.x, mdr.y - exportHall.y)).toBeGreaterThan(20)
  })
})
