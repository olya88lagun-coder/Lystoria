import { describe, expect, it } from "vitest"
import { getSeriesShell, seriesSeasonCompletedLabel } from "@/lib/series-shell"

describe("series progress season labels", () => {
  it("names finished seasons distinctly for Severance", () => {
    const shell = getSeriesShell("severance")!
    expect(seriesSeasonCompletedLabel(shell, 1)).toBe("Сезон 1 просмотрен")
    expect(seriesSeasonCompletedLabel(shell, 2)).toBe("Сезон 2 просмотрен")
    expect(seriesSeasonCompletedLabel(shell, 1)).not.toBe(shell.copy.completedStatusLabel)
  })
})
