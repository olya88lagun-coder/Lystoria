import { describe, expect, it } from "vitest"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { getSeriesShell } from "@/lib/series-shell"

describe("Chernobyl SeriesShell B+C parity", () => {
  it("keeps Chernobyl closedMini path data without about.seasons chapters", () => {
    const shell = getSeriesShell("chernobyl")!
    expect(shell.about.seasons).toBeUndefined()
    expect(shell.seasons).toEqual([{ season: 1, episodeCount: 5, title: "Мини-сериал" }])
    expect(shell.about.atmosphere).toHaveLength(3)
    expect(shell.about.credits?.cast).toHaveLength(5)
  })

  it("renders compact episode path under About lead when seasons chapters are absent", () => {
    const source = readFileSync(
      path.join(process.cwd(), "src/components/series-workspace.tsx"),
      "utf8"
    )
    expect(source).toMatch(/about\.seasons && about\.seasons\.length > 0/)
    expect(source).toMatch(
      /!\(about\.seasons && about\.seasons\.length > 0\)[\s\S]*?SeriesEpisodePath[\s\S]*?variant="compact"[\s\S]*?hideSeasonNav/
    )
    expect(source).toMatch(
      /!\(about\.seasons && about\.seasons\.length > 0\)[\s\S]*?Серии/
    )
  })

  it("ships a zone floor-plan board for Chernobyl", () => {
    const shell = getSeriesShell("chernobyl")!
    expect(shell.floorPlanSrc).toBe("/places/chernobyl/floor-plan.jpg")
    expect(
      existsSync(path.join(process.cwd(), "content/media/places/chernobyl/floor-plan.jpg"))
    ).toBe(true)
  })

  it("skins Chernobyl with documentary tokens and still framing, not Lumon", () => {
    const css = readFileSync(path.join(process.cwd(), "src/app/inception-film.css"), "utf8")
    const start = css.indexOf(".chernobyl-series {")
    expect(start).toBeGreaterThanOrEqual(0)
    const nextSkin = css.indexOf(".severance-series {", start + 1)
    const block = css.slice(start, nextSkin > start ? nextSkin : undefined)
    expect(block).toMatch(/--ch-primary/)
    expect(block).toMatch(/--ch-amber/)
    expect(block).not.toMatch(/#2a524a|#c4a574|--sev-/)
    expect(css).toMatch(
      /\.chernobyl-series \.chernobyl-still img \{[^}]*object-position:\s*center 38%/
    )
    expect(block).toMatch(/\.series-progress-gate/)
    expect(block).toMatch(/\.series-discuss-modes/)
    expect(block).toMatch(/\.diary-save-button/)
    expect(block).toMatch(
      /\.series-floor-map-board \{[^}]*aspect-ratio:\s*16\s*\/\s*9/
    )
  })

  it("keeps Severance compact path nested inside about.seasons chapters", () => {
    const source = readFileSync(
      path.join(process.cwd(), "src/components/series-workspace.tsx"),
      "utf8"
    )
    const seasonsBlock = source.match(
      /\{about\.seasons && about\.seasons\.length > 0 && \([\s\S]*?SeriesEpisodePath[\s\S]*?variant="compact"[\s\S]*?hideSeasonNav[\s\S]*?\)\}/
    )
    expect(seasonsBlock).not.toBeNull()
    expect(getSeriesShell("severance")!.about.seasons?.length).toBe(2)
  })
})
