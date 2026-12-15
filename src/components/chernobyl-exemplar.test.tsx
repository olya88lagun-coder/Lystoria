import { describe, expect, it } from "vitest"
import { chernobylAbout, chernobylSources } from "@/lib/chernobyl-content"
import {
  canOpenChernobylQuiz,
  chernobylSeriesSections,
  resolveChernobylSeriesSection,
} from "@/lib/chernobyl-workspace"
import { catalogEntries } from "@/lib/catalog"
import { getWorld } from "@/lib/worlds"

describe("Chernobyl serial exemplar shell", () => {
  it("exposes four series sections and Prestige-like tab aliases", () => {
    expect(chernobylSeriesSections.map((s) => s.id)).toEqual([
      "about",
      "world",
      "discuss",
      "records",
    ])
    expect(resolveChernobylSeriesSection("cast")).toBe("world")
    expect(resolveChernobylSeriesSection("quiz")).toBe("discuss")
  })

  it("keeps About idea, making-of and creation sources without spoilers of the finale", () => {
    expect(chernobylAbout.idea.title).toMatch(/идея/i)
    expect(chernobylAbout.makingOf.body).toMatch(/Мейзин|Ignalina|Игналина|podcast/i)
    expect(chernobylSources.length).toBeGreaterThanOrEqual(3)
    expect(chernobylAbout.lead).not.toMatch(/суд|Хомюк|эксперимент РБМК/i)
  })

  it("lists understanding check in catalog materials while staying partial until publish", () => {
    const entry = catalogEntries().find((item) => item.workId === "chernobyl")
    expect(entry?.worldReadiness).toBe("partial")
    expect(entry?.materials).toEqual(
      expect.arrayContaining(["Идея и создание", "Проверка понимания", "АЭС · Припять · власть"])
    )
    expect(getWorld("chernobyl")?.understandingCheck?.questions).toHaveLength(6)
    expect(canOpenChernobylQuiz({ kind: "episode", season: 1, episode: 4, label: "S01E04" })).toBe(
      false
    )
  })
})
