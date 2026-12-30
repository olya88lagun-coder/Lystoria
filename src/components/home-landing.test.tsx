import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { HomeLanding } from "./home-landing"
import SchoolPage from "@/app/catalog/books/school/page"
import { getAuthorForWork } from "@/lib/authors"
import { getBookOrigin } from "@/lib/book-origins"
import { catalogEntries } from "@/lib/catalog"
import { filterCatalog } from "@/lib/catalog-search"
import { getWork } from "@/lib/works"
import { defaultState, defaultWorkProgress } from "@/lib/storage"
import { lessonReturn, readerReturn } from "@/lib/reader-return"
import { prestigeCompletedBookmark } from "@/lib/prestige-workspace"
import type { Note } from "@/lib/types"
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
  expect(html.match(/Вопрос к первой главе/g)).toHaveLength(6)
  expect(html).toContain("Вопрос к предисловию")
  for (const id of ["eugene-onegin", "dead-souls", "crime-and-punishment", "anna-karenina", "master-and-margarita", "war-and-peace", "hero-of-our-time"]) {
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
    expect(html).toContain(`aria-label="${id === "hero-of-our-time" ? "К предисловию" : "К первой главе"} · ${book!.title}"`)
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

it("keeps the four stories discoverable as illustrated worlds, independently of access", () => {
  const entries = catalogEntries()
  for (const filters of [{ readyWorld: true }, { level: "world" as const }, { readyWorld: true, level: "world" as const }]) {
    const visible = filterCatalog(entries, filters)
    for (const workId of ["eugene-onegin", "master-and-margarita", "the-prestige", "severance"]) {
      expect(visible.find(entry => entry.workId === workId)).toMatchObject({
        level: "world", worldReadiness: "ready", status: "live", coverage: expect.any(String),
      })
    }
  }
})

it("returns to a lesson answer without creating a bookmark or exposing the text", () => {
  const answer: Note = { id: "own-answer", workId: "eugene-onegin", origin: "lesson", text: "Личная мысль",
    bookmark: { kind: "chapter", index: 0, label: "К уроку" }, createdAt: "2026-12-30" }
  const state = { ...defaultState, notes: [answer] }
  expect(readerReturn(state)).toBeUndefined()
  expect(lessonReturn(state)).toEqual({
    title: "Евгений Онегин", href: "/work/eugene-onegin?tab=records#note-own-answer",
  })
  expect(lessonReturn({ ...state, notes: [{ ...answer, deletedAt: "2026-12-31" }] })).toBeUndefined()
  expect(lessonReturn({ ...state, notes: [{ ...answer, origin: "room" }] })).toBeUndefined()
})

it("resumes Prestige in the world only after explicit completion", () => {
  const film = { ...defaultWorkProgress("the-prestige"), status: "finished" as const, bookmark: prestigeCompletedBookmark() }
  expect(readerReturn({ ...defaultState, progress: { [film.workId]: film } })?.href)
    .toBe("/work/the-prestige?tab=world#watch-sections")
  const timed = { ...film, bookmark: { ...film.bookmark, label: "На 2 ч 10 мин" } }
  expect(readerReturn({ ...defaultState, progress: { [film.workId]: timed } })?.href)
    .toBe("/work/the-prestige#watch-progress")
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
