import { describe, expect, it } from "vitest"
import { catalogEntries, liveClosedWorldIds } from "./catalog"
import { filterCatalog, parseCatalogFilters } from "./catalog-search"
import { works } from "./works"

describe("public catalog", () => {
  it("contains every available work without expanding world grants", () => {
    const entries = catalogEntries()
    expect(entries.filter(entry => entry.status === "live").map(entry => entry.workId).sort()).toEqual(works.map(work => work.id).sort())
    expect(entries.find(entry => entry.workId === "stalker")?.level).toBe("guide")
    expect(liveClosedWorldIds()).not.toContain("stalker")
    expect(filterCatalog(entries, { query: "Начало", kind: "film", level: "world" }).map(e => e.workId)).toEqual(["inception"])
    expect(liveClosedWorldIds()).not.toContain("inception")
  })

  it("searches creator names regardless of case, punctuation or е/ё", () => {
    expect(filterCatalog(catalogEntries(), { query: "  ТАРКОВСКИЙ " }).map(entry => entry.workId)).toEqual(["stalker"])
    expect(filterCatalog(catalogEntries(), { query: "сент экзюпери" }).map(entry => entry.workId)).toEqual(["little-prince"])
    const sample = [{ ...catalogEntries()[0]!, title: "Ёжик в тумане" }]
    expect(filterCatalog(sample, { query: "ежик" })).toHaveLength(1)
  })

  it("matches all search tokens and composes format and material filters", () => {
    expect(filterCatalog(catalogEntries(), { query: "маргарита булгаков", kind: "book", level: "world" }).map(entry => entry.workId)).toEqual(["master-and-margarita"])
    expect(filterCatalog(catalogEntries(), { query: "маргарита", kind: "film" })).toHaveLength(0)
    expect(filterCatalog(catalogEntries(), { level: "card" })).toEqual([])
    const card = { ...catalogEntries()[0]!, level: "card" as const }
    expect(filterCatalog([card], { level: "card" })).toEqual([card])
  })

  it("keeps upcoming titles out of live search results and never mutates source", () => {
    const entries = catalogEntries()
    const before = entries.map(entry => entry.id)
    expect(filterCatalog(entries, { query: "престолов" })).toEqual([])
    expect(filterCatalog(entries, { query: "престолов", status: "soon" })).toHaveLength(1)
    expect(entries.map(entry => entry.id)).toEqual(before)
  })

  it("safely parses URL values and ignores unsupported filter values", () => {
    expect(parseCatalogFilters({ q: ["Булгаков", "other"], level: "wrong", genre: "Мистический роман" })).toEqual({ query: "Булгаков", level: "", genre: "Мистический роман", mood: "" })
  })

  it("drops URL restrictions unavailable in the selected format", () => {
    expect(parseCatalogFilters({ q: "Друзья", level: "card" }, "series")).toEqual({ query: "Друзья", genre: "", mood: "", level: "" })
    expect(parseCatalogFilters({ genre: "Ситком", mood: "Отдохнуть и улыбнуться" }, "book")).toEqual({ query: "", genre: "", mood: "", level: "" })
  })
})
