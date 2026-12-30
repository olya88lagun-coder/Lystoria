import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { AccessProvider } from "@/lib/access-context"
import { StoreProvider } from "@/lib/store"
import { catalogEntries } from "@/lib/catalog"
import { lessons } from "@/lib/school-lessons"
import { parseCatalogFilters } from "@/lib/catalog-search"
import { WorldCatalog } from "./world-catalog"

const renderCatalog = (query = "") => renderToStaticMarkup(<StoreProvider><AccessProvider><WorldCatalog initialFilters={parseCatalogFilters({ q: query })} /></AccessProvider></StoreProvider>)

it("advertises the complete illustrated Inception companion with a full-view spoiler boundary", () => {
  const html = renderCatalog("Начало")
  expect(html).toContain("Рисованный мир")
  expect(html).toContain("Уровни сна")
  expect(html).toContain("после полного просмотра")
  expect(html).toContain("Рисованный мир и разбор — бесплатно")
  expect(html).not.toContain("Мир требует отдельного доступа")
  expect(html).not.toContain("Герои завязки")
})

it("separates available works from upcoming titles and exposes honest card depth", () => {
  const html = renderCatalog()
  expect(html).toContain('aria-label="Поиск по названию, автору, герою или теме"')
  expect(html).toContain("Сталкер")
  expect(html).toContain("Личные заметки")
  expect(html.indexOf("Доступные истории")).toBeLessThan(html.indexOf("Сталкер"))
  expect(html.indexOf("Готовим к публикации")).toBeLessThan(html.indexOf("Игра престолов"))
  expect(html).not.toContain(">Закрыт<")
  expect(html).not.toContain("Cursor")
})

it("keeps the illustrated world filter available when all published films have a world", () => {
  const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorldCatalog kind="film" /></AccessProvider></StoreProvider>)
  expect(html).toContain("С готовым миром")
  expect(html).toContain('<option value="world">Рисованный мир</option>')
})

it("shows the complete free Welton world in the film card and its preview", () => {
  const html = renderCatalog("Общество мёртвых поэтов")
  expect(html).toContain('aria-label="Что внутри «Общество мёртвых поэтов» (1989)"')
  expect(html).toContain("Мир создан")
  expect(html).toContain("Рисованный мир и разбор — бесплатно")
  expect(html).toContain("Две линии событий")
  expect(html).toContain("12 иллюстраций · 7 разборов и 6 вопросов после просмотра")
  expect(html).not.toContain("Путеводитель, закладка и заметки — бесплатно")
  expect(html).not.toContain("Мир требует отдельного доступа")
})

it("renders an empty result with a reset instead of unrelated work cards", () => {
  const html = renderCatalog("такого названия точно нет")
  expect(html).toContain("Истории не найдены")
  expect(html.match(/Сбросить поиск и фильтры/g)).toHaveLength(1)
  expect(html).not.toContain('href="/work/master-and-margarita"')
})

it("carries search across format links and tells series preparation coverage", () => {
  const html = renderCatalog("Друзья")
  expect(html).toContain("q=%D0%94%D1%80%D1%83%D0%B7%D1%8C%D1%8F")
  expect(html).toContain("Сезоны 1–4 · 97 серий")
})

it("opens on search and a compact list with optional detail and filters", () => {
  const html = renderCatalog()
  expect(html).toContain('aria-controls="catalog-filter-panel"')
  expect(html).toContain('id="catalog-filter-panel" hidden')
  expect(html).toContain('aria-haspopup="dialog"')
  expect(html).toContain('aria-label="Что внутри «Джейн Эйр» (1847)"')
  expect(html).toContain('<dialog class="story-sheet"')
  expect(html).toContain('aria-label="Сортировка"')
  expect(html).toContain('class="catalog-open"')
})

it("separates scope, readiness and book resources on each published card", () => {
  const html = renderCatalog()
  const ready = catalogEntries().filter(item => item.status === "live" && item.worldReadiness === "ready")
  expect(html.match(/class="tile-scope"/g)).toHaveLength(ready.length)
  expect(html.match(/>Мир создан<\/p>/g)).toHaveLength(ready.length)
  const books = ready.filter(item => item.kind === "book")
  expect(html.match(/class="sheet-reading"/g)).toHaveLength(books.length)
  for (const book of books) expect(html).toContain(`#history-${book.workId}"`)
  expect(html.match(/href="\/catalog\/books\/school#/g)).toHaveLength(lessons.length)
  for (const lesson of lessons) expect(html).toContain(`href="/catalog/books/school#${lesson.id}"`)
})

it("keeps a selected theme in format links and excludes announcements", () => {
  const initialFilters = parseCatalogFilters({ collection: "memory" })
  const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorldCatalog initialFilters={initialFilters} /></AccessProvider></StoreProvider>)
  expect(html).toContain('href="/catalog/films?collection=memory"')
  expect(html).toContain("Память и время")
  expect(html).toContain("Цветы для Элджернона")
  expect(html).not.toContain("Готовим к публикации")
  expect(html).not.toContain("Игра престолов")
})

it("keeps a correction optional and does not link to another empty search", () => {
  const html = renderCatalog("Онегни")
  expect(html).toContain("Искать «Онегин»")
  expect(html).toContain('value="Онегни"')
  expect(html).not.toContain('class="story-tile"')
  const film = (q: string) => renderToStaticMarkup(<StoreProvider><AccessProvider>
    <WorldCatalog kind="film" initialFilters={parseCatalogFilters({ q }, "film")} />
  </AccessProvider></StoreProvider>)
  expect(film("Онегин")).toContain("Искать во всех форматах")
  expect(film("выдуманное название")).not.toContain("Искать во всех форматах")
  expect(renderCatalog("Игра престолов")).toContain("Ниже есть совпадения в планах")
})

it("keeps announcements and genuine misses separate", () => {
  const soon = renderCatalog("Игра престолов")
  expect(soon).toContain("История пока в планах")
  expect(soon).not.toContain("Истории не найдены")
  const absent = renderCatalog("Придуманное название книги")
  expect(absent).toContain("Истории не найдены")
  expect(absent).not.toContain("Готовим к публикации")
  expect(absent).not.toContain('class="story-tile"')
})
