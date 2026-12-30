import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import SchoolPage from "@/app/catalog/books/school/page"
import LessonPage, { generateStaticParams } from "@/app/catalog/books/school/[id]/page"
import sitemap from "@/app/sitemap"
import { catalogEntries } from "@/lib/catalog"
import { lessons } from "@/lib/school-lessons"
import { lessonHref, storyHref } from "@/lib/story-links"
import { noteHref, selectNotes } from "@/lib/notes"
import { normalizeAppState, serializeState } from "@/lib/storage"
import { getWork } from "@/lib/works"
import { impressions } from "@/lib/master-book-journal"
import { StoreProvider } from "@/lib/store"
import { NoteCard } from "./note-card"

it("opens the five first chapters independently of the reading bookmark", () => {
  const list = renderToStaticMarkup(<SchoolPage />)
  expect(generateStaticParams()).toHaveLength(6)
  expect(new Set(lessons.map(entry => entry.id)).size).toBe(5)
  const urls = sitemap().map(item => item.url)
  const entries = catalogEntries()
  for (const { id } of lessons) {
    expect(entries.find(entry => entry.workId === id)).toMatchObject({ status: "live", worldReadiness: "ready" })
    expect(list).toContain(`href="${lessonHref(id)}"`)
    expect(list).not.toContain(`/work/${id}?tab=path`)
    expect(urls).toContain("https://lystoria.ru" + lessonHref(id))
  }
})

it.each(lessons)("shows two excerpts, the source and the exact return link for $id on first visit", async lesson => {
  const { id, url, passages, question } = lesson
  const page = await LessonPage({ params: Promise.resolve({ id }) })
  const html = renderToStaticMarkup(<StoreProvider>{page}</StoreProvider>)
  expect(html.match(/<blockquote>/g)).toHaveLength(2)
  for (const [, excerpt] of passages) expect(html).toContain(excerpt)
  expect(html).toContain(question)
  expect(html).toContain(`href="${url}"`)
  expect(html).toContain(`href="/catalog/books/school#${id}"`)
  expect(html).toContain(`#history-${id}`)
  expect(html).toContain("Сохранить в дневник")
  expect(html).not.toContain("Обсудить финал")
  if (id === "eugene-onegin") {
    expect(html).toContain("<details><summary>Сверить ответ · Разбор двух строф</summary>")
    expect(html.indexOf("Сохранить в дневник")).toBeLessThan(html.indexOf("Разбор двух строф"))
    expect(html).toContain("Скопировать ссылку на урок")
    expect(html).toContain('href="/together/onegin"')
    expect(html).not.toContain("utm_")
  } else {
    expect(html).not.toContain("Разбор двух строф")
    expect(html).not.toContain("/together/onegin")
  }
})

it("keeps a lesson answer available after reload without replacing the book position", () => {
  const workId = "eugene-onegin"
  const progress = { [workId]: { workId, status: "finished", bookmark: { kind: "chapter", index: 8, label: "Глава 8" } } }
  const note = { id: "answer", workId, origin: "lesson", text: "Два голоса", createdAt: "2026-12-29T12:00:00Z",
    bookmark: { kind: "chapter", index: 0, label: "К уроку · Глава 1" } }
  const state = normalizeAppState(JSON.parse(serializeState(normalizeAppState({ progress, notes: [note] }))))
  expect(state.progress[workId]).toMatchObject(progress[workId])
  expect(storyHref(getWork(workId)!, state.progress[workId])).toBe("/work/eugene-onegin?tab=path")
  expect(state.notes[0]).toMatchObject(note)
  expect(noteHref(state.notes[0])).toBe("/work/eugene-onegin?tab=records#note-answer")
  const card = renderToStaticMarkup(<StoreProvider><NoteCard note={state.notes[0]} /></StoreProvider>)
  expect(card).toContain(`href="${lessonHref(workId)}"`)
  expect(card).toContain("К уроку · Глава 1")
})

it("finds lesson answers without treating them as personal reading impressions", () => {
  const { notes } = normalizeAppState({ notes: [
    { id: "answer", workId: "master-and-margarita", origin: "lesson", text: "Пустая аллея",
      bookmark: { kind: "chapter", index: 0, label: "До первой главы" } },
  ] })
  expect(selectNotes(notes, { query: "к уроку" })).toHaveLength(1)
  expect(impressions(notes).first).toBeUndefined()
})
