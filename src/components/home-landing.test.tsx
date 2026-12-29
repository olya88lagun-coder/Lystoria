import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { HomeLanding } from "./home-landing"
import SchoolPage from "@/app/catalog/books/school/page"
import { getAuthorForWork } from "@/lib/authors"
import { getBookOrigin } from "@/lib/book-origins"
import { catalogEntries } from "@/lib/catalog"
import { getWork } from "@/lib/works"
import { defaultState, defaultWorkProgress } from "@/lib/storage"
import { readerReturn } from "@/lib/reader-return"
import { readingProgress } from "@/lib/reading-progress"
import { getSeriesShell } from "@/lib/series-shell"
import { HomeShelf } from "./home-shelf"
import { StoreProvider } from "@/lib/store"

it("introduces the companion, links three real formats and labels its example", () => {
  const html = renderToStaticMarkup(<StoreProvider><HomeLanding /></StoreProvider>)
  expect(html).toContain("Обсуждайте книги, фильмы и сериалы")
  expect(html).toContain("Чтение и просмотр — вне сайта")
  for (const format of ["books", "films", "series"]) {
    expect(html).toContain(`href="/catalog/${format}"`)
  }
  expect(html).toContain("На примере одной истории")
  expect(html).not.toContain("Продолжить с закладки")
})

it("shows an honest empty room instead of pre-populating a new visitor's shelf", () => {
  const html = renderToStaticMarkup(<StoreProvider><HomeShelf /></StoreProvider>)
  expect(html).not.toContain("Ну что, обсудим")
  expect(html).not.toContain('class="shelf-book"')
  expect(html).toContain('href="/catalog"')
})

it("offers a mood, an existing story and a school route on the first visit", () => {
  const html = renderToStaticMarkup(<StoreProvider><HomeLanding /></StoreProvider>)
  expect(html).toContain("Выбрать на вечер")
  expect(html).toContain('href="#story-search"')
  expect(html).toContain('id="story-search"')
  expect(html).toContain('name="q"')
  expect(html).toContain('action="/catalog"')
  expect(html).toContain('href="/catalog/books/school"')
  expect(html).toContain('href="/catalog/books/authors"')
})

it("connects each opening question to its full author, book history and first chapter lesson", () => {
  const html = renderToStaticMarkup(<SchoolPage />)
  const entries = catalogEntries()
  expect(html.match(/Вопрос к первой главе/g)).toHaveLength(5)
  for (const id of ["eugene-onegin", "dead-souls", "crime-and-punishment", "anna-karenina", "master-and-margarita"]) {
    const book = entries.find(item => item.workId === id)
    expect(book?.status).toBe("live")
    expect(book?.worldReadiness).toBe("ready")
    expect(book?.coverage).toBeTruthy()
    expect(html).toContain(book!.coverage!)
    const author = getAuthorForWork(id)!
    expect(html).toContain(`href="/catalog/books/authors/${author.id}"`)
    expect(html).toContain(`href="/catalog/books/authors/${author.id}#history-${id}"`)
    expect(html).toContain(getBookOrigin(id)!.title)
    expect(html).toContain(`href="/catalog/books/school/${id}"`)
    expect(html).toContain(`aria-label="К первой главе · ${book!.title}"`)
  }
})

it("returns to the most recent active story across formats and ignores plans", () => {
  const book = { ...defaultWorkProgress("eugene-onegin"), status: "in_progress" as const,
    bookmark: { kind: "chapter" as const, index: 4, label: "Глава 4" }, lastActiveAt: "2026-12-01" }
  const film = { ...defaultWorkProgress("the-prestige"), status: "in_progress" as const,
    bookmark: { kind: "timecode" as const, seconds: 1200, label: "На 0 ч 20 мин" }, lastActiveAt: "2026-12-02" }
  const plan = { ...defaultWorkProgress("severance"), lastActiveAt: "2026-12-03" }
  const state = { ...defaultState, progress: { [plan.workId]: plan, [book.workId]: book } }
  expect(readerReturn(state)?.href).toBe("/work/eugene-onegin?tab=path")
  expect(readerReturn({ ...state, progress: { ...state.progress, [film.workId]: film } })).toMatchObject({
    href: "/work/the-prestige#watch-progress", position: "На 0 ч 20 мин",
  })
})

it("links every published series to its episode-aware world and counts only covered episodes", () => {
  for (const entry of catalogEntries().filter(item => item.kind === "series" && item.status === "live")) {
    const work = getWork(entry.workId!)!
    const shell = getSeriesShell(work.id)!
    const bookmark = { kind: "episode" as const, season: 1, episode: 2, label: "S01E02" }
    const saved = { ...defaultWorkProgress(work.id), bookmark, status: "in_progress" as const }
    const result = readerReturn({ ...defaultState, progress: { [work.id]: saved } })
    expect(result?.href).toBe(`/work/${work.id}?tab=cast#watch-sections`)
    expect(readingProgress(work.id, bookmark).total).toBe(shell.seasons.reduce((sum, s) => sum + s.episodeCount, 0))
  }
})
