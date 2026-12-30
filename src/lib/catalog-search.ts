import { catalogEntries, type CatalogEntry } from "./catalog"
import { lessons } from "./school-lessons"
import type { WorkKind } from "./types"

// The first matching work supplies the cover in each format. Publication status stays in the catalog.
export const collections = [
  {
    id: "mystery", title: "Тайны и улики",
    ids: ["the-prestige", "true-detective", "crime-and-punishment", "harry-potter-book", "shutter-island", "sherlock", "dark", "harry-potter-film"],
  },
  {
    id: "family", title: "Семья и выбор",
    ids: ["anna-karenina", "east-of-eden", "pride-and-prejudice", "beartown", "dead-poets-society", "interstellar", "dark", "friends"],
  },
  {
    id: "memory", title: "Память и время",
    ids: ["severance", "hero-of-our-time", "flowers-for-algernon", "nineteen-eighty-four", "arrival", "inception", "interstellar", "dark", "war-and-peace"],
  },
  {
    id: "love", title: "Любовь и разлука",
    ids: ["jane-eyre", "eugene-onegin", "master-and-margarita", "anna-karenina", "interstellar", "friends", "severance", "pride-and-prejudice", "arrival", "little-prince"],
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
  "hero-of-our-time": [
    "Лермонтова Лермонтову Юрьевич героя нашего времени Григорий Александрович Печорин Печорина Печорину журнал",
    "Максим Максимыч Бэла Бела Бэлы Казбич Тамань Вулич Фаталист Княжна Мери Мэри Вера Вернер Грушницкий Грушницкого Карагез Азамат к уроку герои история создания",
  ].join(" "),
  "war-and-peace": [
    "Войны Войну мире мира Войне миром Толстого Николаевич",
    "Пьер Пьера Безухов Безухова Наташа Наташи Наташу Наташе Ростова Ростовой Ростовы",
    "Андрей Болконский Болконского Болконскому Болконские Марья Марьи Болконская",
    "Кутузов Бородино Каратаев Шерер Соня Курагины эпилог к уроку герои история создания",
  ].join(" "),
  "eugene-onegin": "Евгения Онегина Сергеевич Пушкина Татьяна Таня Ларина Ларины Ольга Владимир Ленский Ленской Филипьевна Зарецкий Трике Гильо Татьяны Лариной Ленского Онегине",
  "crime-and-punishment": "Преступления наказания Михайлович Достоевского Родя Родион Раскольников Соня Мармеладова Разумихин Дуня Свидригайлов Порфирий Лужин Раскольникова Сони Мармеладовой Сонечка Разумихина",
  "master-and-margarita": "Мастера Маргариту Маргариты Афанасьевич Булгакова Воланд Бездомный Иван Понырев Берлиоз Коровьев Фагот Бегемот Гелла Азазелло Лиходеев Стравинский Аннушка Понтий Пилат Иешуа Га-Ноцри Левий Матвей Ершалаим Каифа Афраний Варенуха Бенгальский Босой Латунский Могарыч Фрида Римский Низа Крысобой Иуда Банга Вар-равван Воланда Маргарите",
  "dead-souls": "Мёртвых душ Васильевич Гоголя Чичиков Манилов Коробочка Ноздрёв Собакевич Плюшкин Селифан Петрушка Копейкин Чичикова Плюшкина Ноздрёва Манилова",
  "anna-karenina": "Анны Анну Карениной Каренину Николаевич Толстого Вронский Вронская Каренин Левин Лёвин Кити Китти Щербацкая Щербацкие Натали Львова Долли Стива Облонский Облонская Кознышев Серёжа Бетси Тверская Варенька Весловский Каренине Вронского Левина Облонских Щербацких",
  "little-prince": "Маленького принца Лётчик Роза Лис",
  "harry-potter-book": "Поттера философского камня Harry Potter Гермиона Грейнджер Рон Уизли Дамблдор Хогвартс Rowling",
  "harry-potter-film": "Поттера философского камня Harry Potter Гермиона Грейнджер Рон Уизли Дамблдор Хогвартс",
  "pride-and-prejudice": "Гордости предубеждения Элизабет Лиззи Беннет мистер Дарси Бингли Pride and Prejudice",
  "beartown": "Медвежьего угла Бакмана Бьорнстад Beartown",
  "sherlock": "Шерлока Холмс Холмса Джон Ватсон Уотсон Мориарти Sherlock",
  "flowers-for-algernon": "Цветов Киза Чарли Гордон Элджернон Flowers for Algernon",
  "nineteen-eighty-four": "Оруэлла Уинстон Уинстона Смит Джулия Orwell",
  "east-of-eden": "Стейнбека Траск Адам Арон Калеб East of Eden",
  "jane-eyre": "Рочестер Рочестера Торнфилд Jane Eyre",
  "the-prestige": "Роберт Энжиер Энджер Альфред Борден Джон Каттер Нолана The Prestige",
  "arrival": "Луиза Бэнкс Прибытия Arrival",
  "shutter-island": "Тедди Дэниелс Shutter Island",
  "shawshank-redemption": "Энди Дюфрейн Ред The Shawshank Redemption",
  "truman-show": "Труман Бёрбанк The Truman Show",
  "dead-poets-society": "Китинг Нил Перри Тодд Андерсон Dead Poets Society",
  "interstellar": "Купер Мёрф Нолана Interstellar",
  "inception": "Кобб Ариадна Нолана Inception",
  "stalker": "Тарковского Сталкера Писатель Профессор Stalker",
  "friends": "Рэйчел Рейчел Моника Фиби Джоуи Чендлер Чандлер Росс Friends",
  "severance": "Разделения Марк Скаут Хелли Люмон Lumon Severance",
  "true-detective": "Раст Коул Марти Харт True Detective",
  "dark": "Йонас Канвальд Винден Dark",
  "chernobyl": "Чернобыля Легасов Припять Chernobyl",
}

const formats: Record<string, WorkKind> = {
  книга: "book", книги: "book", фильм: "film", фильмы: "film", сериал: "series", сериалы: "series",
}

// Accept the names printed on the shelves, without adding single words like «и» to every title.
const themes = new Map<string, readonly string[]>()
for (const { title, ids } of collections) {
  const name = normalized(title)
  themes.set(name, ids)
  for (const word of name.split(" и ")) themes.set(word, ids)
}

const themeForms = new Map([["семью", "семья"], ["дружбу", "дружба"], ["разлуку", "разлука"], ["правду", "правда"]])

function searchTerms(tokens: string[]) {
  const kinds = tokens.filter(token => Object.hasOwn(formats, token)).map(token => formats[token])
  const phrase = tokens.filter(token => !Object.hasOwn(formats, token)).join(" ")
  const subject = phrase.replace(/^про /, "")
  const theme = themes.get(themeForms.get(subject) ?? subject)
  const school = /^(к уроку|школьная классика|школьная программа|для школы|по школьной программе)( |$)/.exec(phrase)
  const heroes = /^(герои и связи|герои|персонажи)( романа)? /.exec(phrase)
  const history = /^история создания( романа)?( |$)/.exec(phrase)
  const prefix = school ?? heroes ?? history
  const words = phrase.slice(prefix?.[0].length ?? 0).split(" ").filter(Boolean)
  return { kinds, theme, school: Boolean(school), book: Boolean(school || history), words }
}

function matchesWords(entry: CatalogEntry, terms: ReturnType<typeof searchTerms>) {
  const { kinds, theme, school, book, words } = terms
  if (kinds.some(kind => kind !== entry.kind)) return false
  if (theme) return Boolean(entry.workId && theme.includes(entry.workId))
  if (book && entry.kind !== "book") return false
  if (school && !lessons.some(lesson => lesson.id === entry.workId)) return false
  if (!words.length) return true
  const names = normalized(`${entry.title} ${entry.author ?? ""} ${variants[entry.workId ?? ""] ?? ""}`)
  const genre = normalized(entry.genre ?? "").split(" ")
  return words.every(token => names.includes(token) || token === String(entry.year ?? "") || genre.includes(token))
}

export function filterCatalog(entries: CatalogEntry[], filters: Partial<CatalogFilters> & { kind?: WorkKind; status?: CatalogEntry["status"] } = {}) {
  const query = filters.query?.trim() ?? ""
  const tokens = normalized(query).split(" ").filter(Boolean)
  if (query && !tokens.length) return []
  const terms = searchTerms(tokens)
  const selection: readonly string[] | undefined = collections.find(c => c.id === filters.collection)?.ids
  const results = entries.filter(entry => {
    return entry.status === (filters.status ?? "live") &&
      (!selection || (entry.workId && selection.includes(entry.workId))) &&
      (!filters.readyWorld || entry.worldReadiness === "ready") &&
      (!filters.kind || entry.kind === filters.kind) &&
      (!filters.genre || entry.genre === filters.genre) &&
      (!filters.mood || entry.mood === filters.mood) &&
      (!filters.level || entry.level === filters.level) &&
      matchesWords(entry, terms)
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

type SearchHelp = { label: string; filters: CatalogFilters; allFormats?: boolean; planned?: boolean }

// Try one change first. Only offer an action if its destination contains a match.
function relaxFilters(entries: CatalogEntry[], filters: CatalogFilters, kind?: WorkKind): SearchHelp | undefined {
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
  const unrestricted = { query, order, genre: "", mood: "", level: "" as const }
  if (!query.trim()) {
    if (filterCatalog(entries, { ...unrestricted, kind }).length) return { label: "Сбросить фильтры", filters: unrestricted }
    return
  }
  if (filterCatalog(entries, unrestricted).length) {
    const allFormats = !filterCatalog(entries, { ...unrestricted, kind }).length
    return { label: allFormats ? "Убрать фильтры и искать во всех форматах" : "Убрать фильтры и оставить запрос", filters: unrestricted, allFormats }
  }
  if (filterCatalog(entries, { query, status: "soon" }).length) {
    return { label: "Посмотреть в планах каталога", planned: true, filters: unrestricted, allFormats: Boolean(kind) }
  }
}

export function catalogSearchHelp(entries: CatalogEntry[], filters: CatalogFilters, kind?: WorkKind): SearchHelp | undefined {
  const match = relaxFilters(entries, filters, kind)
  if (match) return match
  const correction = suggestCatalogQuery(entries, filters.query)
  if (!correction) return
  const corrected = { ...filters, query: correction }
  const label = `Искать «${correction}»`
  if (filterCatalog(entries, { ...corrected, kind }).length) return { label, filters: corrected }
  // The suggested spelling has a live match, but it may be outside this shelf or format.
  const fallback = relaxFilters(entries, corrected, kind)
  if (fallback) return {
    ...fallback,
    label: `${fallback.label} · «${correction}»`,
  }
}
