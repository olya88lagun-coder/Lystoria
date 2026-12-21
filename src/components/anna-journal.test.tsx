import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { annaChapters } from "@/lib/anna-chapters"
import { heroHeading, journalText, resolveItem, savedKeys, storageKey, toggleSaved } from "@/lib/anna-journal"
import { guestFreeGrants } from "@/lib/guest-access"
import type { Bookmark, Note } from "@/lib/types"
import { buildWorldPayload } from "@/lib/world-payload"
import { AnnaJournal, AnnaSave } from "./anna-journal"

const workId = "anna-karenina"
const chapter = (index: number): Bookmark => ({ kind: "chapter", index, label: annaChapters[index - 1]?.label ?? "Начало" })
const data = buildWorldPayload(workId, chapter(239), guestFreeGrants())
const note = (id: string, index: number, text: string): Note => ({
  id, workId, text, bookmark: chapter(index), createdAt: `2026-02-${id}T12:00:00Z`,
})
let position: number
let notes: Note[]
let storage: Map<string, string>

vi.mock("@/lib/store", () => ({
  useStore: () => ({ ready: true, state: { notes }, getProgress: () => ({ bookmark: chapter(position) }) }),
}))
vi.mock("@/lib/work-world-context", () => ({ useWorkWorld: () => ({ ready: true, payload: data }) }))
// Exercise the hydrated snapshot in Vitest's server renderer.
vi.mock("react", async original => ({
  ...await original<typeof import("react")>(),
  useSyncExternalStore: (_subscribe: unknown, read: () => unknown) => read(),
}))

beforeEach(() => {
  position = 35
  notes = []
  storage = new Map()
  vi.stubGlobal("window", Object.assign(new EventTarget(), {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
  }))
})
afterEach(() => vi.unstubAllGlobals())

const journal = (payload = data) => renderToStaticMarkup(
  <AnnaJournal bookmark={chapter(position)} data={payload} tools={<span>Мои инструменты</span>} />
)

it("compares the reader’s replies in creation order and keeps the complete editable originals", () => {
  const question = data.chapterGuides[34].hint
  notes = [
    { ...note("01", 0, "Жду встречи с героями"), updatedAt: "2026-03-01T12:00:00Z" },
    note("02", 35, `${question}\n\nСмотрю на всё иначе.\n\nИ ещё одна мысль.`),
    note("03", 5, "Цитата из «роман.txt»\n\n«Запомнившиеся слова»\n\nМоя мысль: Об этом стоит подумать."),
    note("04", 5, "План\n\nОпора: своё издание, номера глав и страницы указаны читателем."),
    note("05", 5, "Проверка понимания «Анны Карениной»\n\nРезультаты"),
    { ...note("06", 5, "Удалённое"), deletedAt: "2026-03-01T12:00:00Z" },
    { ...note("07", 1, "Чужое"), workId: "other" },
  ]
  const html = journal()
  const front = html.split("Мои записи")[0]
  expect(front.replaceAll("\n", " ")).toMatch(/Первое впечатление.*Жду встречи с героями.*Последнее впечатление.*Смотрю на всё иначе\./)
  expect(front).not.toContain(question)
  expect(front).not.toMatch(/Результаты|Опора:/)
  expect(html).not.toMatch(/Удалённое|Чужое/)
  for (const text of [notes[1].text, "Часть II · глава 1", "Записать, что изменилось", "Изменить запись", "В корзину",
    "Корзина (1)", "Поиск по записям", "Открыть личный файл книги TXT", "Мои инструменты", "Моя мысль: Об этом стоит подумать."]) {
    expect(html).toContain(text)
  }
  expect(html).toMatch(/<blockquote[^>]*>«Запомнившиеся слова»<\/blockquote>/)
  expect(html.match(/id="note-02"/g)).toHaveLength(1)
})

it("offers a return to an earlier opinion without overwriting it and preserves quoted punctuation", () => {
  notes = [note("01", 1, "Кому сочувствую?\n\nПока только Долли.")]
  expect(journal()).toContain("Записать, что изменилось")
  expect(journalText("quote", " Мои слова ")).toBe("«Мои слова»")
  expect(journalText("quote", "«Мои слова»")).toBe("«Мои слова»")
  notes.push(note("02", 35, journalText("change", "Теперь понимаю и Стиву.")))
  expect(journal().split("Мои записи")[0]).toMatch(/Пока только Долли\..*Теперь понимаю и Стиву\./)
})

it("hides later entries, quotes, trash and the ending on rewind, including at zero", () => {
  notes = [
    note("01", 0, "Перед чтением"), note("02", 1, "Первая глава"),
    note("03", 239, journalText("ending", "Итоговая мысль")), note("04", 239, "«Финальная цитата»"),
    { ...note("05", 239, "Поздняя запись"), deletedAt: "2026-03-01T12:00:00Z" },
  ]
  position = 239
  expect(journal()).toContain("Итоговая мысль")
  position = 238
  expect(journal()).not.toMatch(/Итоговая мысль|Мой итог|Финальная цитата|Корзина \(1\)|note-03/)
  position = 0
  expect(journal()).not.toContain("Первая глава")
  expect(journal()).toContain("Перед чтением")
  position = 239
  expect(journal()).toContain("Финальная цитата")
  expect(journal()).toContain("Мой итог")
})

it("keeps scene and place IDs distinct, validates the chapter and preserves hidden saves on toggle", () => {
  const button = (index: number) => renderToStaticMarkup(<AnnaSave kind="scene" id="ice" chapter={index} />)
  storage.set("lystoria:master-and-margarita:keepsakes:v1", '["scene:ice"]')
  expect(button(9)).toContain('aria-pressed="false"')
  expect(button(8)).toBe("")
  toggleSaved("scene:ice")
  toggleSaved("place:ice")
  expect(button(9)).toContain('aria-pressed="true"')
  expect(journal()).toContain("На катке")
  expect(journal()).toContain("Каток в Зоологическом саду")
  position = 8
  expect(button(9)).toBe("")
  toggleSaved("character:dolly")
  expect(journal()).not.toMatch(/ice.webp|На катке|Каток в Зоологическом саду/)
  expect(journal()).toContain("Дарья Облонская")
  position = 9
  toggleSaved("scene:ice")
  expect(journal()).not.toContain("На катке")
  expect(journal()).toContain("Каток в Зоологическом саду")
})

it("uses only delivered, unlocked material and never renders stored titles or URLs", () => {
  storage.set(storageKey, "bad JSON")
  expect(journal()).toContain("Новая запись")
  storage.set(storageKey, JSON.stringify(["character:dolly", "character:dolly", "character:dolly:later",
    "scene:hay", "place:unknown", null, { title: "Подмена", src: "https://invalid.example" }]))
  expect(journal().match(/\/api\/media\/portraits\/anna-karenina\/dolly.webp/g)).toHaveLength(1)
  expect(journal()).not.toMatch(/Подмена|invalid.example|haymaking|unknown/)
  expect(journal({ ...data, depth: false })).not.toContain("Дарья Облонская")
  expect(journal({ ...data, workId: "other" })).not.toContain("Дарья Облонская")
  position = 0
  expect(journal()).not.toContain("Дарья Облонская")
})

it("resolves every real portrait, place and scene at its own chapter even when artwork is reused", () => {
  const items = [
    ...data.unlocked.characters.map(person => ({ key: `character:${person.id}`, at: person.unlockedAt })),
    ...data.unlocked.places.map(place => ({ key: `place:${place.id}`, at: place.unlockedAt })),
    ...data.education!.study!.scenes.map(scene => ({ key: `scene:${scene.id}`, at: chapter(scene.chapter) })),
  ]
  const keys = savedKeys(JSON.stringify(items.map(item => item.key)))
  expect(keys.size).toBe(items.length)
  for (const { key, at } of items) {
    if (at.kind !== "chapter") throw new Error(key)
    expect(resolveItem(key, data, chapter(at.index - 1)), key).toBeUndefined()
    expect(resolveItem(key, data, at), key).toMatchObject({ chapter: at.index, src: expect.any(String) })
  }
})

it("reads only explicit replies for the selected hero, keeping the original editable note", () => {
  const heading = "Мой взгляд · Дарья Облонская: Почему я ей верю?"
  notes = [
    note("04", 35, `${heading}\n\nМне близка её решимость.\n\nИ всё же я сомневаюсь.`),
    note("03", 23, "Мой взгляд · Анна Каренина: Что я думаю?\n\nОна меня удивила."),
    note("02", 19, `${heading}\n\nТеперь замечаю её усталость.`),
    { ...note("01", 4, `${heading}\n\nСначала было жаль.`), updatedAt: "2026-04-01T12:00:00Z" },
    note("05", 4, "Дарья Облонская: Почему я ей верю?\n\nОбычная заметка."),
    note("06", 4, "Кому я верю?\n\nДарья Облонская мне ближе."),
    { ...note("07", 4, `${heading}\n\nНе показывать.`), deletedAt: "2026-04-02T12:00:00Z" },
    { ...note("08", 4, `${heading}\n\nДругая книга.`), workId: "other" },
  ]
  const html = journal()
  const story = html.match(/<section[^>]*aria-label="Я и герои"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? ""
  expect(story).toContain("/api/media/portraits/anna-karenina/dolly.webp")
  expect(story).toMatch(/Сначала было жаль[\s\S]*Теперь замечаю её усталость[\s\S]*Мне близка её решимость\.\n\nИ всё же я сомневаюсь/)
  expect(story).toContain("Часть I · глава 4")
  expect(story).toContain("Часть II · глава 1")
  expect(story).not.toMatch(/Она меня удивила|Обычная заметка|мне ближе|Не показывать|Другая книга/)
  expect(html).toContain(notes[0].text)
  expect(html.match(/id="note-04"/g)).toHaveLength(1)
  expect(html.split("Мои записи и цитаты")[0].match(/Сначала было жаль/g)).toHaveLength(1)
})

it("keeps hero replies compatible with the chapter switcher and isolates them on rewind", () => {
  const heading = heroHeading("Анна Каренина", "Как я\n\nк ней отношусь?")
  expect(heading).toBe("Мой взгляд · Анна Каренина: Как я к ней отношусь?")
  notes = [note("01", 18, `${heading}\n\nСразу доверяю.`), note("02", 23, `${heading}\n\nУже не так уверена.`)]
  toggleSaved("character:anna")
  position = 23
  expect(journal()).toContain("Убрать из любимых героев: Анна Каренина")
  position = 18
  expect(journal()).toContain("Сразу доверяю.")
  expect(journal()).not.toContain("Уже не так уверена.")
  position = 17
  expect(journal()).not.toMatch(/Анна Каренина|Сразу доверяю|anna\.webp/)
  position = 0
  expect(journal()).not.toContain("Я и герои")
  position = 23
  expect(journal()).toContain("Уже не так уверена.")
  expect(journal()).toContain("Убрать из любимых героев: Анна Каренина")
})

it("offers heroes of the current chapter alongside favorites without treating incidental mentions as opinions", () => {
  position = 23
  notes = [note("01", 23, "Екатерина Щербацкая\n\nНа балу была мазурка.")]
  const story = journal().match(/<section[^>]*aria-label="Я и герои"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? ""
  expect(story).toContain("/api/media/portraits/anna-karenina/kitty.webp")
  expect(story).toContain("Анна Каренина")
  expect(story).toContain("Алексей Вронский")
  expect(story).not.toContain("На балу была мазурка.")
  expect(story).toContain("Записать своё отношение")
  toggleSaved("character:dolly")
  expect(journal()).toContain("Убрать из любимых героев: Дарья Облонская")
})

it("resolves chapter illustrations independently of scenes and only at a delivered reading", () => {
  const illustrated = { ...data, annaFocus: data.annaFocus!.map(focus => ({
    ...focus, image: focus.chapter === 23 ? { src: "/plates/ball.webp", alt: "Бал" } : undefined,
  })) }
  const atBall = chapter(23)
  expect(resolveItem("plate:23", illustrated, atBall)).toEqual({
    kind: "plate", id: "23", chapter: 23, title: data.unlocked.confusionNodes[22].title, src: "/plates/ball.webp",
  })
  for (const key of ["plate:0", "plate:023", "plate:23:later", "plate:22", "plate:ball"]) {
    expect(resolveItem(key, illustrated, atBall)).toBeUndefined()
  }
  expect(resolveItem("plate:23", illustrated, chapter(22))).toBeUndefined()
  expect(resolveItem("plate:23", { ...illustrated, unlocked: { ...data.unlocked, confusionNodes: [] } }, atBall)).toBeUndefined()
  toggleSaved("plate:23")
  position = 22
  toggleSaved("scene:ice")
  expect(journal(illustrated)).not.toContain("/plates/ball.webp")
  position = 23
  expect(journal(illustrated)).toContain("/plates/ball.webp")
  expect(journal(illustrated)).toContain("На катке")
})
