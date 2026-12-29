import { describe, expect, it } from "vitest"
import { catalogEntries, catalogReadinessLabel, liveClosedWorldIds } from "./catalog"
import { filterCatalog, parseCatalogFilters } from "./catalog-search"
import { works } from "./works"

describe("public catalog", () => {
  it("contains every available work without expanding world grants", () => {
    const entries = catalogEntries()
    expect(entries.filter(entry => entry.status === "live").map(entry => entry.workId).sort()).toEqual(works.map(work => work.id).sort())
    expect(entries.find(entry => entry.workId === "stalker")?.level).toBe("world")
    expect(liveClosedWorldIds()).toContain("stalker")
    expect(filterCatalog(entries, { query: "Начало", kind: "film", level: "world" }).map(e => e.workId)).toEqual(["inception"])
    expect(liveClosedWorldIds()).not.toContain("inception")
  })

  it("shows prepared editions under both world filters with the published scope", () => {
    const entries = catalogEntries()
    const ready = filterCatalog(entries, { readyWorld: true })
    expect(filterCatalog(entries, { readyWorld: true, level: "world" })).toEqual(ready)
    for (const entry of ready) expect(catalogReadinessLabel(entry)).toBe("Мир создан")
    for (const [id, scope] of Object.entries({
      "shutter-island": "Вводная часть до просмотра · полный разбор после фильма",
      "the-prestige": "Вводная часть до просмотра · полный разбор после фильма",
      "little-prince": "27 глав · 6 иллюстраций к главам",
      "master-and-margarita": "Две части · 32 главы и эпилог",
      "dead-souls": "Первый том, 11 глав · 24 сцены",
      "crime-and-punishment": "Шесть частей и эпилог · 41 глава",
      "eugene-onegin": "Восемь глав · 32 сцены",
      "nineteen-eighty-four": "Три части, 24 главы и приложение · 9 иллюстраций",
      "harry-potter-book": "Первая книга · 17 глав · 6 иллюстраций",
      "flowers-for-algernon": "17 отчётов · 5 иллюстраций",
      "pride-and-prejudice": "Три тома · 61 глава · 5 иллюстраций",
      "jane-eyre": "38 глав · 8 иллюстрированных эпизодов",
      friends: "Сезоны 1–4",
      "true-detective": "Сезоны 1–2",
      dark: "26 серий",
      sherlock: "12 основных серий",
    })) {
      expect(ready.find(entry => entry.workId === id)?.coverage).toContain(scope)
    }
    for (const id of ["dark", "sherlock"]) {
      expect(ready.find(entry => entry.workId === id)?.freeMaterials).toBe(true)
      expect(liveClosedWorldIds()).not.toContain(id)
    }
  })

  it("keeps introductions and announcements out of the ready selection", () => {
    const entries = catalogEntries()
    for (const id of ["shawshank-redemption", "truman-show", "dead-poets-society"]) {
      const entry = entries.find(item => item.workId === id)!
      expect(catalogReadinessLabel(entry)).toBe("Пока путеводитель")
      expect(filterCatalog([entry], { readyWorld: true })).toHaveLength(0)
    }
    expect(filterCatalog(entries, { status: "soon", readyWorld: true })).toHaveLength(0)
  })

  it("keeps Shawshank in guides only and reports the available material", () => {
    const entries = catalogEntries()
    const query = "Побег из Шоушенка"
    const guides = filterCatalog(entries, { query, kind: "film", level: "guide" })
    expect(guides.map(entry => entry.workId)).toEqual(["shawshank-redemption"])
    expect(guides[0].coverage).toBe("Первые сцены фильма · 2 героя и 3 вопроса для себя")
    expect(filterCatalog(entries, { query, level: "world" })).toEqual([])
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
