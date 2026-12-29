import { expect, it } from "vitest"
import { renderToStaticMarkup as render } from "react-dom/server"
import { getWork, works } from "@/lib/works"
import { readerReturn } from "@/lib/reader-return"
import { storyHref } from "@/lib/story-links"
import { isPublicPage } from "@/lib/story-events"
import { normalizeAppState, serializeState } from "@/lib/storage"
import { readingProgress } from "@/lib/reading-progress"
import { getBookWorkspace } from "@/lib/book-workspaces"
import { ChapterLetter } from "./chapter-letter"
import { AfterCredits } from "./after-credits"
import { generateMetadata } from "@/app/work/[id]/page"
import { StoreProvider } from "@/lib/store"
import { StatsView } from "./stats-view"
import { FoxSample } from "./fox-sample"

it("keeps a first visit independent from a saved chapter", () => {
  const sample = render(<FoxSample />)
  expect(sample.match(/aria-pressed="false"/g)).toHaveLength(3)
  expect(sample).toContain("/work/master-and-margarita?tab=path")
  expect(sample).not.toContain("textarea")
  for (const work of works) expect(storyHref(work)).toBe("/work/" + work.id)
})

it("restores the right workspace without passing private positions in URLs", () => {
  const bookmark = { kind: "chapter" as const, index: 2, label: "private" }
  for (const workId of ["anna-karenina", "eugene-onegin", "jane-eyre", "the-prestige", "severance", "friends", "sherlock", "dark", "chernobyl", "true-detective", "inception"]) {
    const work = getWork(workId)!
    const mark = work.kind === "book" ? bookmark : work.kind === "series"
      ? { kind: "episode" as const, season: 1, episode: 2, label: "private" }
      : { kind: "timecode" as const, seconds: 180, label: "private" }
    const link = storyHref(work, { workId, bookmark: mark, status: "in_progress" })
    expect(link).not.toContain("private")
    expect(link).toContain(work.kind === "book" ? "?tab=path" : work.kind === "film"
      ? "#watch-progress" : "?tab=cast#watch-sections")
    expect(storyHref(work, { workId, bookmark: mark, status: "want" })).toBe("/work/" + workId)
  }
  for (const work of works.filter(item => item.kind === "book")) {
    expect(readingProgress(work.id, bookmark).total).toBe(getBookWorkspace(work.id)?.chapters)
  }
})

it("does not render sealed contents even on the last chapter without an explicit reveal", () => {
  const letter = { chapter: 2, text: "личное предсказание" }
  const load = (value: unknown) => normalizeAppState({ progress: { test: { letter: value } } })
  expect(normalizeAppState(JSON.parse(serializeState(load(letter)))).progress.test.letter).toEqual(letter)
  expect(load({ chapter: 0, text: "bad" }).progress.test.letter).toBeUndefined()
  expect(load({ chapter: 1, text: "a".repeat(1201) }).progress.test.letter).toBeUndefined()
  for (const finished of [false, true]) {
    const html = render(<ChapterLetter chapter={finished ? 8 : 3} finished={finished} letter={letter} save={() => {}} />)
    expect(html).not.toContain(letter.text)
    expect(html.includes("Распечатать письмо")).toBe(finished)
  }
})

it("offers a film-specific first question with no second viewer answer exposed", () => {
  const skip = () => {}
  const questions = new Set<string>()
  for (const workId of ["the-prestige", "shutter-island", "arrival", "inception", "interstellar", "stalker", "harry-potter-film"]) {
    const html = render(<AfterCredits workId={workId} onDiscuss={skip} onWorld={skip} onNotes={skip} />)
    expect(html).toContain("Обсудить вдвоём")
    expect(html).not.toContain("Зритель 2")
    questions.add(html)
  }
  expect(questions.size).toBe(7)
})

it("keeps the personal area out of public page hits", () => {
  for (const path of ["/room", "/diary", "/diary/x", "/stats", "/journeys", "/api/access"]) expect(isPublicPage(path)).toBe(false)
  expect(isPublicPage("/catalog/books")).toBe(true)
})

it("never assigns catalog-wide taste to first-time visitors", () => {
  const html = render(<StoreProvider><StatsView /></StoreProvider>)
  expect(html).toContain("Мой вкус")
  expect(html).not.toContain("taste-charts")
  expect(html).not.toContain("стартовой полке")
})

it("distinguishes all works in page titles and canonical links", async () => {
  const titles = new Set()
  for (const work of works) {
    const result = await generateMetadata({ params: Promise.resolve({ id: work.id }) })
    expect(result.alternates?.canonical).toBe("https://lystoria.ru/work/" + work.id)
    expect(result.description).toBeTruthy()
    expect(result.title).toContain(work.title)
    titles.add(result.title)
  }
  expect(titles.size).toBe(works.length)
})

it("offers a finale conversation at Jane Eyre 38, including legacy bookmarks, without changing progress", () => {
  const jane = (index: number, status?: string) => normalizeAppState({
    progress: { "jane-eyre": { status, bookmark: { kind: "chapter", index, label: `Глава ${index}` } } },
  })
  for (const status of [undefined, "in_progress", "finished"]) {
    const state = jane(38, status)
    const before = serializeState(state)
    expect(readerReturn(state)).toMatchObject({
      position: "Глава 38 из 38", action: "Обсудить финал", last: true,
      href: "/work/jane-eyre?tab=companion#master-panel-discuss",
      path: "/work/jane-eyre?tab=path#reading-position",
    })
    expect(serializeState(state)).toBe(before)
  }
  expect(readerReturn(jane(37))).toMatchObject({ last: false, prompt: "", action: "Продолжить с закладки" })
  expect(readerReturn(jane(12, "finished"))).toBeUndefined()
  for (const work of works.filter(item => item.kind === "book")) {
    const index = getBookWorkspace(work.id).chapters
    const state = normalizeAppState({ progress: { [work.id]: { bookmark: { kind: "chapter", index, label: "Финал" } } } })
    expect(readerReturn(state)?.prompt).toBeTruthy()
    expect(readerReturn(state)?.href).toContain("tab=companion")
  }
})
