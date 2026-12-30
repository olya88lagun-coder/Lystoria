import { describe, expect, it } from "vitest"
import { catalogEntries, catalogReadinessLabel, liveClosedWorldIds } from "./catalog"
import { catalogFormatQuery, catalogQuery, catalogSearchHelp, collections, filterCatalog, parseCatalogFilters, suggestCatalogQuery } from "./catalog-search"
import { catalogScope } from "./catalog-story"
import { seasons } from "./reading-progress"
import { getSeriesShell } from "./series-shell"
import { lessons } from "./school-lessons"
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
      "dead-poets-society": "12 иллюстраций · 7 разборов и 6 вопросов после просмотра",
      "truman-show": "Вводная часть до просмотра · полный разбор после фильма",
      "shawshank-redemption": "Вводная часть до просмотра · полный разбор после фильма",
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

  it("shows the published units and uses the same episode counts as the series pages", () => {
    const entries = catalogEntries()
    const scopes = new Map(entries.map(entry => [entry.workId, catalogScope(entry)]))
    expect(scopes.get("beartown")).toBe("50 глав")
    expect(scopes.get("dead-souls")).toBe("Первый том · 11 глав")
    expect(scopes.get("nineteen-eighty-four")).toBe("24 главы и приложение")
    expect(scopes.get("flowers-for-algernon")).toBe("17 отчётов")
    expect(scopes.get("friends")).toBe("Сезоны 1–4 · 97 серий")
    expect(scopes.get("severance")).toBe("Сезоны 1–2 · 19 серий")
    for (const entry of filterCatalog(entries, { kind: "series" })) {
      const id = entry.workId!
      const counts = getSeriesShell(id)!.seasons.map(season => season.episodeCount)
      expect(seasons[id]).toEqual(counts)
      expect(scopes.get(id)).toContain(String(counts.reduce((n, count) => n + count, 0)))
    }
    for (const entry of entries.filter(item => item.status === "soon")) expect(catalogScope(entry)).toBe("")
  })

  it("keeps each collection live and searchable with both world filters", () => {
    const entries = catalogEntries()
    for (const { id, ids } of collections) {
      const selected = filterCatalog(entries, { collection: id })
      expect(new Set(selected.map(entry => entry.kind))).toEqual(new Set(["book", "film", "series"]))
      expect(selected.map(item => item.workId).sort()).toEqual([...ids].sort())
      expect(filterCatalog(entries, { collection: id, status: "soon" })).toEqual([])
      expect(filterCatalog(entries, { collection: id, readyWorld: true })).toEqual(selected)
      expect(filterCatalog(entries, { collection: id, level: "world" })).toEqual(selected)
      expect(filterCatalog(entries, { collection: id, level: "world", readyWorld: true })).toEqual(selected)
    }
    const covered = new Set<string>(collections.flatMap(item => [...item.ids]))
    expect(covered).toEqual(new Set(works.map(work => work.id)))
    expect(parseCatalogFilters({ collection: "unknown" }).collection).toBeUndefined()
  })

  it("preserves compatible filters between formats, including the book and film with the same title", () => {
    const filters = parseCatalogFilters({ collection: "mystery", q: "Гарри", ready: "1", level: "world", sort: "newest" })
    expect(filterCatalog(catalogEntries(), filters).map(entry => entry.workId)).toEqual(["harry-potter-film", "harry-potter-book"])
    const href = catalogFormatQuery({ ...filters, genre: "Ситком" }, "film")
    const next = parseCatalogFilters(Object.fromEntries(new URLSearchParams(href)), "film")
    expect(next).toEqual(filters)
    expect(filterCatalog(catalogEntries(), { ...next, kind: "film" }).map(entry => entry.workId)).toEqual(["harry-potter-film"])
  })

  it("keeps introductions and announcements out of the ready selection", () => {
    const entries = catalogEntries()
    const entry = { ...entries.find(item => item.workId === "dead-poets-society")!, level: "guide" as const, worldReadiness: undefined }
    expect(catalogReadinessLabel(entry)).toBe("Пока путеводитель")
    expect(filterCatalog([entry], { readyWorld: true })).toHaveLength(0)
    expect(filterCatalog(entries, { status: "soon", readyWorld: true })).toHaveLength(0)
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

describe("catalog search assistance", () => {
  const entries = catalogEntries()
  const ids = (query: string) => filterCatalog(entries, { query }).map(entry => entry.workId)

  it("finds every exact title and supports common forms, initials, formats and years", () => {
    for (const work of works) expect(ids(work.title)).toContain(work.id)
    for (const [query, id] of Object.entries({
      "Ф. М. Достоевский": "crime-and-punishment", "Н.В. Гоголь": "dead-souls",
      "А. С. Пушкин": "eugene-onegin", "Войну и мир": "war-and-peace", "М. А. Булгаков": "master-and-margarita",
      "Евгения Онегина": "eugene-onegin", "Анну Каренину": "anna-karenina", "Мертвых душ": "dead-souls",
      "Престиж фильм": "the-prestige", "Разделение сериал": "severance", "1984": "nineteen-eighty-four",
      "Гарри Поттер 2001": "harry-potter-film", "книга Гарри Поттер": "harry-potter-book",
    })) expect(ids(query)).toEqual([id])
    expect(ids("Л. Н. Толстой").sort()).toEqual(["anna-karenina", "war-and-peace"])
    expect(ids("Престиж сериал")).toEqual([])
    expect(ids("?!")).toEqual([])
  })

  it("suggests only a unique, viable single correction without changing the results", () => {
    expect(ids("Онегни")).toEqual([])
    expect(suggestCatalogQuery(entries, "Онегни")).toBe("Онегин")
    expect(suggestCatalogQuery(entries, "фильм Интерстелар")).toBe("фильм Интерстеллар")
    expect(suggestCatalogQuery(entries, "Достоевскй")).toBe("Достоевский")
    for (const query of ["Интерстеллар", "книга Интерстелар", "престолов", "1994", "Онегни Пушкен", " ... "]) {
      expect(suggestCatalogQuery(entries, query)).toBeUndefined()
    }
    const ambiguous = ["Полка", "Почка"].map(title => ({ ...entries[0], title }))
    expect(suggestCatalogQuery(ambiguous, "Понка")).toBeUndefined()
  })

  it("offers a working route and keeps compatible filters, query and order", () => {
    const filters = parseCatalogFilters({ q: "Онегин", collection: "mystery", level: "world", ready: "1", sort: "oldest" })
    const help = catalogSearchHelp(entries, filters, "book")!
    expect(help.filters).toEqual({ ...filters, collection: undefined })
    const restored = parseCatalogFilters(Object.fromEntries(new URLSearchParams(catalogQuery(help.filters))))
    expect(filterCatalog(entries, restored).map(entry => entry.workId)).toEqual(["eugene-onegin"])
    const other = catalogSearchHelp(entries, restored, "film")
    expect(other).toMatchObject({ filters: restored, allFormats: true })
    expect(catalogSearchHelp(entries, { ...filters, query: "престолов" })?.label).toContain("планах")
    expect(catalogSearchHelp(entries, { ...filters, query: "нет такого автора" }, "film")).toBeUndefined()
  })
})

describe("search by public names, collections and reading tasks", () => {
  const entries = catalogEntries()
  const examples: Record<string, string[]> = {
    "Наташа Ростова": ["war-and-peace"],
    "Пьер Безухов": ["war-and-peace"],
    "к уроку Война и мир": ["war-and-peace"],
    "герои Анны Карениной": ["anna-karenina"],
    "история создания Мёртвых душ": ["dead-souls"],
    "Чарли Гордон": ["flowers-for-algernon"],
    "Уинстон Смит": ["nineteen-eighty-four"],
    "Рочестер": ["jane-eyre"],
    "Раскольникова": ["crime-and-punishment"],
    "мистер Дарси": ["pride-and-prejudice"],
    "герои Евгения Онегина": ["eugene-onegin"],
    "Гермиона": ["harry-potter-book", "harry-potter-film"],
    "фильм Гермиона": ["harry-potter-film"],
    "Холмс": ["sherlock"],
    "Купер Мёрф": ["interstellar"],
    "сериал Friends": ["friends"],
    "сериал Severance": ["severance"],
    "фильмы Нолана": ["inception", "the-prestige", "interstellar"],
    "научная фантастика": ["arrival", "interstellar", "stalker"],
    "антиутопия": ["nineteen-eighty-four"],
    "фильмы про любовь": ["interstellar", "arrival"],
    "сериалы семья и выбор": ["dark", "friends"],
    "книги к уроку": lessons.map(lesson => lesson.id),
  }
  it.each(Object.entries(examples))("finds the intended works for %s", (query, expected) => {
    expect(filterCatalog(entries, { query }).map(e => e.workId).sort()).toEqual([...expected].sort())
  })

  it("keeps the school search in sync with real lessons and does not invent editions", () => {
    expect(filterCatalog(entries, { query: "школьная классика" }).map(e => e.workId).sort()).toEqual(lessons.map(l => l.id).sort())
    for (const query of ["Придуманное название книги", "фильм Онегин", "книга сериал", "престиж сериал", "constructor", "герои несуществующего романа"]) {
      expect(filterCatalog(entries, { query })).toEqual([])
    }
  })

  it("allows a choice in every format and finds the same works from each shelf title", () => {
    for (const { id, ids, title } of collections) {
      expect(new Set(ids).size).toBe(ids.length)
      for (const kind of ["book", "film", "series"] as const) {
        const shelf = filterCatalog(entries, { kind, collection: id })
        expect(shelf.length).toBeGreaterThanOrEqual(2)
        expect(filterCatalog(entries, { query: title, kind, readyWorld: true, level: "world" })).toEqual(shelf)
      }
    }
  })

  it("recovers a typo behind a format or collection without dropping other choices", () => {
    const filters = parseCatalogFilters({ q: "Онегни", collection: "mystery", level: "world", ready: "1", sort: "newest" })
    const withinBooks = catalogSearchHelp(entries, filters, "book")!
    expect(withinBooks.filters).toEqual({ ...filters, query: "Онегин", collection: undefined })
    const fromFilms = catalogSearchHelp(entries, { ...filters, collection: undefined }, "film")!
    expect(fromFilms.allFormats).toBe(true)
    expect(filterCatalog(entries, fromFilms.filters).map(item => item.workId)).toEqual(["eugene-onegin"])
    expect(catalogSearchHelp(entries, { ...filters, query: "Игра престолов" })?.planned).toBe(true)
    expect(catalogSearchHelp(entries, { ...filters, query: "Придуманное название книги" })).toBeUndefined()
  })
})
