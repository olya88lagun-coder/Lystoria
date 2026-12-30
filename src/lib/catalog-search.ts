import { catalogEntries, type CatalogEntry } from "./catalog"
import type { WorkKind } from "./types"

// The first matching work supplies the cover in each format. Publication status stays in the catalog.
export const collections = [
  {
    id: "mystery", title: "Тайны и улики",
    ids: ["the-prestige", "true-detective", "crime-and-punishment", "harry-potter-book", "shutter-island", "sherlock", "dark", "harry-potter-film"],
  },
  {
    id: "family", title: "Семья и выбор",
    ids: ["anna-karenina", "east-of-eden", "pride-and-prejudice", "beartown", "dead-poets-society", "interstellar", "dark"],
  },
  {
    id: "memory", title: "Память и время",
    ids: ["severance", "flowers-for-algernon", "nineteen-eighty-four", "arrival", "inception", "interstellar", "dark", "war-and-peace"],
  },
  {
    id: "love", title: "Любовь и разлука",
    ids: ["jane-eyre", "eugene-onegin", "master-and-margarita", "anna-karenina", "interstellar", "friends", "severance"],
  },
  {
    id: "friendship", title: "Дружба и верность",
    ids: ["little-prince", "shawshank-redemption", "sherlock", "friends", "harry-potter-book", "harry-potter-film", "dead-poets-society", "war-and-peace"],
  },
  {
    id: "truth", title: "Правда и иллюзии",
    ids: ["truman-show", "dead-souls", "chernobyl", "stalker", "nineteen-eighty-four", "inception", "severance"],
  },
] as const

export type CollectionId = typeof collections[number]["id"]
export type CatalogOrder = "title" | "newest" | "oldest"
export type CatalogFilters = { collection?: CollectionId; order?: CatalogOrder; query: string; genre: string; mood: string; level: "" | CatalogEntry["level"]; readyWorld?: boolean }
export type CatalogSearchParams = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] ?? "" : value ?? ""

export function parseCatalogFilters(params: CatalogSearchParams = {}, kind?: WorkKind): CatalogFilters {
  const level = first(params.level)
  const order = first(params.sort)
  const entries = catalogEntries().filter(entry => entry.status === "live" && (!kind || entry.kind === kind))
  const collection = collections.find(item => item.id === first(params.collection))
  const genre = first(params.genre)
  const mood = first(params.mood)
  return { ...(collection && { collection: collection.id }), ...(order === "title" || order === "newest" || order === "oldest" ? { order } : {}), ...(first(params.ready) === "1" ? { readyWorld: true } : {}), query: first(params.q).slice(0, 200), genre: entries.some(entry => entry.genre === genre) ? genre : "", mood: entries.some(entry => entry.mood === mood) ? mood : "", level: (level === "card" || level === "guide" || level === "world") && entries.some(entry => entry.level === level) ? level : "" }
}

function normalized(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase("ru").replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
}

// Public names and common forms only. Do not search descriptions, private notes or plot details.
const variants: Record<string, string> = {
  "eugene-onegin": "Евгения Онегина Сергеевич Пушкина Татьяна Таня Ларина Ларины Ольга Владимир Ленский Ленской Филипьевна Зарецкий Трике Гильо",
  "crime-and-punishment": "Преступления наказания Михайлович Достоевского Родя Родион Раскольников Соня Мармеладова Разумихин Дуня Свидригайлов Порфирий Лужин",
  "master-and-margarita": "Мастера Маргариту Маргариты Афанасьевич Булгакова Воланд Бездомный Иван Понырев Берлиоз Коровьев Фагот Бегемот Гелла Азазелло Лиходеев Стравинский Аннушка Понтий Пилат Иешуа Га-Ноцри Левий Матвей Ершалаим Каифа Афраний Варенуха Бенгальский Босой Латунский Могарыч Фрида Римский Низа Крысобой Иуда Банга Вар-равван",
  "dead-souls": "Мёртвых душ Васильевич Гоголя Чичиков Манилов Коробочка Ноздрёв Собакевич Плюшкин Селифан Петрушка Копейкин",
  "anna-karenina": "Анны Анну Карениной Каренину Николаевич Толстого Вронский Вронская Каренин Левин Лёвин Кити Китти Щербацкая Щербацкие Натали Львова Долли Стива Облонский Облонская Кознышев Серёжа Бетси Тверская Варенька Весловский",
  "little-prince": "Маленького принца",
  "harry-potter-book": "Поттера философского камня Harry Potter",
  "harry-potter-film": "Поттера философского камня Harry Potter",
  "pride-and-prejudice": "Гордости предубеждения",
  "beartown": "Медвежьего угла Бакмана",
  "sherlock": "Шерлока",
  "flowers-for-algernon": "Цветов Киза",
  "nineteen-eighty-four": "Оруэлла",
}

variants["war-and-peace"] = [
  "Войны Войну мире мира Войне миром Толстого Николаевич",
  "Пьер Пьера Безухов Безухова Наташа Наташи Наташу Наташе Ростова Ростовой Ростовы",
  "Андрей Болконский Болконского Болконскому Болконские Марья Марьи Болконская",
  "Кутузов Бородино Каратаев Шерер Соня Курагины эпилог к уроку герои история создания",
].join(" ")

const formats: Record<string, WorkKind> = {
  книга: "book", книги: "book", фильм: "film", фильмы: "film", сериал: "series", сериалы: "series",
}

function matchesWords(entry: CatalogEntry, tokens: string[]) {
  if (!tokens.length) return true
  const names = normalized(`${entry.title} ${entry.author ?? ""} ${variants[entry.workId ?? ""] ?? ""}`)
  return tokens.every(token => {
    if (Object.hasOwn(formats, token)) return entry.kind === formats[token]
    return names.includes(token) || token === String(entry.year ?? "")
  })
}

export function filterCatalog(entries: CatalogEntry[], filters: Partial<CatalogFilters> & { kind?: WorkKind; status?: CatalogEntry["status"] } = {}) {
  const query = filters.query?.trim() ?? ""
  const tokens = normalized(query).split(" ").filter(Boolean)
  if (query && !tokens.length) return []
  const selection: readonly string[] | undefined = collections.find(c => c.id === filters.collection)?.ids
  const results = entries.filter(entry => {
    return entry.status === (filters.status ?? "live") &&
      (!selection || (entry.workId && selection.includes(entry.workId))) &&
      (!filters.readyWorld || entry.worldReadiness === "ready") &&
      (!filters.kind || entry.kind === filters.kind) &&
      (!filters.genre || entry.genre === filters.genre) &&
      (!filters.mood || entry.mood === filters.mood) &&
      (!filters.level || entry.level === filters.level) &&
      matchesWords(entry, tokens)
  })
  if (filters.order === "title") results.sort((a, b) => a.title.localeCompare(b.title, "ru", { numeric: true }))
  if (filters.order === "newest" || filters.order === "oldest") {
    const sign = filters.order === "newest" ? -1 : 1
    results.sort((a, b) => {
      if (!a.year || !b.year) return Number(Boolean(b.year)) - Number(Boolean(a.year))
      return sign * (a.year - b.year)
    })
  }
  return results
}

export function catalogFormatFilters(filters: CatalogFilters, kind?: WorkKind) {
  return parseCatalogFilters({
    q: filters.query, sort: filters.order, collection: filters.collection,
    genre: filters.genre, mood: filters.mood, level: filters.level, ready: filters.readyWorld ? "1" : undefined,
  }, kind)
}

export function catalogFormatQuery(filters: CatalogFilters, kind?: WorkKind) {
  return catalogQuery(catalogFormatFilters(filters, kind))
}

export function catalogQuery(filters: Partial<CatalogFilters>) {
  const params = new URLSearchParams()
  if (filters.query) params.set("q", filters.query)
  if (filters.genre) params.set("genre", filters.genre)
  if (filters.mood) params.set("mood", filters.mood)
  if (filters.level) params.set("level", filters.level)
  if (filters.readyWorld) params.set("ready", "1")
  if (filters.collection) params.set("collection", filters.collection)
  if (filters.order) params.set("sort", filters.order)
  const value = params.toString()
  return value ? `?${value}` : ""
}

// One missing, extra, substituted or transposed letter. Never change a query on the reader's behalf.
function oneEdit(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || a === b) return false
  let i = 0
  while (a[i] === b[i]) i++
  if (a.length !== b.length) return a.length > b.length
    ? a.slice(i + 1) === b.slice(i)
    : b.slice(i + 1) === a.slice(i)
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
}

export function suggestCatalogQuery(entries: CatalogEntry[], query: string): string | undefined {
  if (!query.trim() || query.length > 200 || filterCatalog(entries, { query }).length ||
    filterCatalog(entries, { query, status: "soon" }).length) return
  const suggestions = new Set<string>()
  for (const entry of entries) {
    if (entry.status !== "live") continue
    const words = [entry.title, entry.author].join(" ").match(/\p{L}{4,}/gu) ?? []
    for (const { 0: word, index } of query.matchAll(/\p{L}{5,}/gu)) {
      for (const candidate of words) {
        if (!oneEdit(normalized(word), normalized(candidate))) continue
        const corrected = query.slice(0, index) + candidate + query.slice(index + word.length)
        if (corrected.length <= 200 && filterCatalog([entry], { query: corrected }).length) suggestions.add(corrected)
        if (suggestions.size > 1) return
      }
    }
  }
  return [...suggestions][0]
}

type SearchHelp = { label: string; filters: CatalogFilters; allFormats?: boolean }

// Try one change first. Only offer an action if its destination contains a match.
export function catalogSearchHelp(entries: CatalogEntry[], filters: CatalogFilters, kind?: WorkKind): SearchHelp | undefined {
  const { query, order, collection, genre, mood, level, readyWorld } = filters
  const change = [
    { active: collection, label: "Искать без подборки", filters: { ...filters, collection: undefined } },
    { active: genre, label: "Искать в любом жанре", filters: { ...filters, genre: "" } },
    { active: mood, label: "Искать с любым настроением", filters: { ...filters, mood: "" } },
    { active: level, label: "Показать любое наполнение", filters: { ...filters, level: "" as const } },
    { active: readyWorld, label: "Убрать фильтр «С готовым миром»", filters: { ...filters, readyWorld: false } },
  ].find(item => item.active && filterCatalog(entries, { ...item.filters, kind }).length)
  if (change) return { label: change.label, filters: change.filters }
  if (kind && filterCatalog(entries, filters).length) return { label: "Искать во всех форматах", filters, allFormats: true }
  if (!query.trim()) return

  const unrestricted = { query, order, genre: "", mood: "", level: "" as const }
  if (filterCatalog(entries, unrestricted).length) {
    const allFormats = !filterCatalog(entries, { ...unrestricted, kind }).length
    return { label: allFormats ? "Убрать фильтры и искать во всех форматах" : "Убрать фильтры и оставить запрос", filters: unrestricted, allFormats }
  }
  if (filterCatalog(entries, { query, status: "soon" }).length) {
    return { label: "Посмотреть в планах каталога", filters: unrestricted, allFormats: Boolean(kind) }
  }
  const correction = suggestCatalogQuery(entries, query)
  if (correction && filterCatalog(entries, { ...filters, kind, query: correction }).length) {
    return { label: `Искать «${correction}»`, filters: { ...filters, query: correction } }
  }
}
