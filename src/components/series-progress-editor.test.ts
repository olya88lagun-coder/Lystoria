import { describe, expect, it } from "vitest"
import { getSeriesShell, seriesSeasonCompletedLabel, seriesSeasonScoped } from "@/lib/series-shell"

describe("series progress season labels", () => {
  it("names finished seasons distinctly for Severance", () => {
    const shell = getSeriesShell("severance")!
    expect(seriesSeasonCompletedLabel(shell, 1)).toBe("Сезон 1 просмотрен")
    expect(seriesSeasonCompletedLabel(shell, 2)).toBe("Сезон 2 просмотрен")
    expect(seriesSeasonCompletedLabel(shell, 1)).not.toBe(shell.copy.completedStatusLabel)
  })

  it("treats a two-season anthology as season-scoped progress", () => {
    const shell = getSeriesShell("chernobyl")!
    const anthology = {
      ...shell,
      workId: "example-anthology",
      progressProfile: "anthology" as const,
      seasons: [
        { season: 1, episodeCount: 8, title: "Сезон 1" },
        { season: 2, episodeCount: 8, title: "Сезон 2" },
      ],
    }

    expect(seriesSeasonScoped(anthology)).toBe(true)
    expect(seriesSeasonScoped(shell)).toBe(false)
    expect(seriesSeasonCompletedLabel(anthology, 1)).toBe("Сезон 1 просмотрен")
    expect(seriesSeasonCompletedLabel(anthology, 2)).toBe("Сезон 2 просмотрен")
    expect(seriesSeasonCompletedLabel(anthology, 1)).not.toBe(anthology.copy.completedStatusLabel)
  })
})
