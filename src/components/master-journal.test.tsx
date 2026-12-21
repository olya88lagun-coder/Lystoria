import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import type { Bookmark, Note } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { MasterJournal, SaveKeepsake } from "./master-journal"

const workId = "master-and-margarita"
const chapter = (index: number): Bookmark => ({ kind: "chapter", index, label: `Глава ${index}` })
const note = (id: string, index: number, text: string): Note => ({
  id, workId, bookmark: chapter(index), text, createdAt: `2026-01-${id}T10:00:00.000Z`,
})
const data = {
  workId, depth: true,
  leaves: [{ chapter: 12, title: "В театре", placeId: "theatre", question: "Кому верить?", pathQuestion: "Кто на сцене?" }],
  unlocked: {
    characters: [{ id: "actor", name: "Артист", unlockedAt: chapter(1), portrait: { imageSrc: "/portraits/actor.jpg" } }],
    places: [{ id: "theatre", name: "Театр", unlockedAt: chapter(12), imageSrc: "/places/theatre.jpg" }],
  },
} as WorldClientPayload
let position: number
let notes: Note[]
let saved: string

vi.mock("@/lib/store", () => ({
  useStore: () => ({ ready: true, state: { notes }, getProgress: () => ({ bookmark: chapter(position) }) }),
}))
vi.mock("@/lib/work-world-context", () => ({
  useWorkWorld: () => ({ ready: true, payload: data }),
}))
// Vitest's Node renderer normally takes the empty, pre-hydration snapshot.
vi.mock("react", async importOriginal => ({
  ...await importOriginal<typeof import("react")>(),
  useSyncExternalStore: (_subscribe: unknown, read: () => unknown) => read(),
}))

const journal = () => renderToStaticMarkup(<MasterJournal data={data} tools={<span>Мои инструменты</span>} />)

beforeEach(() => {
  position = 12
  notes = []
  saved = "[]"
  vi.stubGlobal("window", { localStorage: { getItem: () => saved } })
})
afterEach(() => { vi.unstubAllGlobals() })

it("keeps the diary tools, TXT privacy, search and edit anchors alongside the reader's own words", () => {
  notes = [
    note("03", 12, "Кому верить?\n\nЯ сомневаюсь в рассказчике."),
    note("02", 5, "Цитата из «личный.txt»\n\n«Запомнившаяся фраза»\n\nМоя мысль: Это важно."),
    { ...note("01", 1, "Сначала думалось иначе"), updatedAt: "2026-01-08T10:00:00.000Z" },
    { ...note("04", 1, "Удалено"), deletedAt: "2026-01-09T10:00:00.000Z" },
    { ...note("05", 1, "Чужая книга"), workId: "1984" },
  ]
  const html = journal()
  for (const text of ["Личное пространство", "Новая запись", "Поиск и корзина", "Записи к произведению",
    "Открыть личный файл книги TXT", "не отправляем её на сервер или лису", "Мои инструменты",
    "Изменить запись", "В корзину", "Корзина (1)", "Моя мысль: Это важно."]) expect(html).toContain(text)
  expect(html).not.toMatch(/Удалено|Чужая книга|Что хочется запомнить\?/)
  expect(html).toMatch(/<blockquote[^>]*>«Запомнившаяся фраза»<\/blockquote>/)
  expect(html.replaceAll("\n", " ")).toMatch(/Первое впечатление.*Сначала думалось иначе.*Последнее впечатление.*Я сомневаюсь в рассказчике/)
  for (const id of ["01", "02", "03"]) expect(html.match(new RegExp(`id="note-${id}"`, "g"))).toHaveLength(1)
})

it("shows the personal ending only at the epilogue, keeping later notes addressable but concealed on rewind", () => {
  notes = [note("01", 33, "Мой итог\n\nЗавершение истории")]
  position = 33
  expect(journal()).toContain("Завершение истории")
  expect(journal()).toContain("Эпилог")
  expect(journal()).not.toContain("Глава 33")
  position = 32
  expect(journal()).not.toMatch(/Мой итог|Завершение истории|Глава 33/)
  expect(journal()).toContain('id="note-01"')
  position = 33
  expect(journal()).toContain("Завершение истории")
})

it("keeps a past path question in the original entry but out of the reader's own impression", () => {
  position = 13
  notes = [note("01", 12, "Кто на сцене?\n\nЯ смотрю на зал.")]
  const html = journal()
  expect(html.split("</header>")[0]).toContain("Я смотрю на зал.")
  expect(html.split("</header>")[0]).not.toContain("Кто на сцене?")
  expect(html).toContain(notes[0].text)
})

it("features the reader's reply, not a worksheet, question or quiz, and preserves each full text in the list", () => {
  notes = [
    note("01", 12, "Кому верить?\n\nНе верю никому."),
    note("02", 12, "Проверка понимания «Мастера и Маргариты»\n\nВопрос теста"),
    note("03", 12, "Мой план\n\nОпора: своё издание, номера глав и страницы указаны читателем."),
  ]
  const html = journal()
  const front = html.split("</header>")[0]
  expect(front).toContain("Первое впечатление")
  expect(front).toContain("Не верю никому.")
  expect(front).not.toMatch(/Вопрос теста|Мой план|Кому верить/)
  expect(html).toContain("Записать, что изменилось")
  for (const entry of notes) expect(html).toContain(entry.text)
})

it("reconstructs unique cards only from trusted unlocked material, even with stale payloads", () => {
  saved = JSON.stringify(["portrait:actor", "art:theatre", "scene:12", "scene:12", "scene:012",
    "art:unknown", null, { title: "Подмена", src: "https://invalid.example" }])
  const html = journal()
  expect(html).toContain("/api/media/portraits/actor.jpg")
  expect(html.match(/\/api\/media\/places\/theatre.jpg/g)).toHaveLength(2)
  expect(html).toContain("В театре")
  expect(html).not.toMatch(/Подмена|invalid.example|unknown/)
  position = 11
  expect(journal()).not.toMatch(/theatre|В театре|Театр/)
  expect(journal()).toContain("Артист")
  position = 0
  expect(journal()).not.toMatch(/Артист|theatre/)
  position = 12
  expect(journal()).toContain("В театре")
})

it("never reuses a saved reference without access to its work, chapter and place", () => {
  saved = '["scene:12"]'
  for (const payload of [
    undefined, { ...data, depth: false }, { ...data, workId: "other" },
    { ...data, leaves: [] }, { ...data, unlocked: { ...data.unlocked, places: [] } },
  ]) {
    const html = renderToStaticMarkup(<MasterJournal tools={null} data={payload} />)
    expect(html).not.toMatch(/theatre|В театре/)
  }
  expect(renderToStaticMarkup(<SaveKeepsake kind="art" id="theatre" title="Театр" chapter={1} />)).toBe("")
  expect(renderToStaticMarkup(<SaveKeepsake kind="portrait" id="actor" title="Артист" chapter={1} src="https://invalid.example" />)).toBe("")
})

it("rejects mismatched scene identifiers and undelivered materials, and tolerates broken storage", () => {
  const button = (id: string) => renderToStaticMarkup(
    <SaveKeepsake id={id} kind="scene" chapter={12} src="/places/theatre.jpg" title="В театре" />
  )
  saved = "broken"
  expect(button("12")).toContain('aria-pressed="false"')
  saved = '["scene:12"]'
  expect(button("12")).toContain('aria-pressed="true"')
  expect(button("1")).toBe("")
  position = 11
  expect(button("12")).toBe("")
  expect(journal()).not.toContain("В театре")
})
