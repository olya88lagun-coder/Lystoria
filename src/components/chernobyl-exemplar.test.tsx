import { describe, expect, it } from "vitest"
import { chernobylAbout, chernobylSources } from "@/lib/chernobyl-content"
import {
  canOpenChernobylQuiz,
  chernobylSeriesSections,
  resolveChernobylSeriesSection,
} from "@/lib/chernobyl-workspace"
import { catalogEntries } from "@/lib/catalog"
import { buildWorldPayload } from "@/lib/world-payload"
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
    expect(chernobylAbout.makingOf.facts).toHaveLength(3)
    expect(chernobylAbout.still.imageSrc).toMatch(/reactor-roof/)
    expect(chernobylAbout.atmosphere).toHaveLength(3)
    expect(chernobylAbout.credits.years).toBe("2019")
    expect(chernobylAbout.credits.creator).toMatch(/Мейзин/)
    expect(chernobylAbout.credits.cast).toHaveLength(5)
    expect(chernobylAbout.credits.cast[0]).toEqual({
      actor: "Джаред Харрис",
      role: "Валерий Легасов",
    })
    expect("episodes" in chernobylAbout).toBe(false)
    expect(chernobylSources.length).toBeGreaterThanOrEqual(3)
    expect(chernobylAbout.lead).not.toMatch(/суд|Хомюк|эксперимент РБМК/i)
    expect(chernobylAbout.still.imageSrc).not.toMatch(/trial/)
  })

  it("lists understanding check in catalog materials and marks the world ready after publish", () => {
    const entry = catalogEntries().find((item) => item.workId === "chernobyl")
    expect(entry?.worldReadiness).toBe("ready")
    expect(entry?.materials).toEqual(
      expect.arrayContaining(["Идея и создание", "Проверка понимания", "АЭС · Припять · власть"])
    )
    expect(getWorld("chernobyl")?.understandingCheck?.questions).toHaveLength(6)
    expect(canOpenChernobylQuiz({ kind: "episode", season: 1, episode: 4, label: "S01E04" })).toBe(
      false
    )
  })

  it("keeps E1 payload without named finale cast or trial events", () => {
    const early = buildWorldPayload(
      "chernobyl",
      { kind: "episode", season: 1, episode: 1, label: "S01E01" },
      { chernobyl: { access: "owned", source: "personal-beta" } }
    )
    const named = early.world?.characters.filter((person) => person.name).map((person) => person.id)
    expect(named).toEqual(expect.arrayContaining(["dyatlov", "lyudmilla", "vasily"]))
    expect(named).not.toContain("gorbachev")
    expect(early.world?.timeline.filter((event) => event.label).map((event) => event.id)).not.toContain(
      "trial"
    )
    expect(early.world?.understandingCheck).toBeUndefined()
  })
})
