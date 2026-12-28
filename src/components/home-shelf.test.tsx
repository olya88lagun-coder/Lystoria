import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { filterShelf, roomShelf } from "@/lib/room-shelf"
import { defaultState, defaultWorkProgress, normalizeAppState, serializeState } from "@/lib/storage"
import { StoreProvider } from "@/lib/store"
import { works } from "@/lib/works"
import { HomeShelf } from "./home-shelf"
import { RoomDiary } from "./room-diary"

const chapter = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const note = {
  id: "desk", workId: "jane-eyre", origin: "room" as const, bookmark: chapter(2),
  text: "Моя первая мысль", createdAt: "2026-12-28T00:00:00Z",
}

describe("personal reading room", () => {
  it("does not invent a bookmark or flash an empty shelf during hydration", () => {
    expect(roomShelf(defaultState)).toEqual([])
    const html = renderToStaticMarkup(<StoreProvider><HomeShelf /></StoreProvider>)
    expect(html).toContain("Открываем полку")
    expect(html).toContain('href="/catalog"')
    expect(html).not.toContain('class="desk-card"')
    expect(html).not.toContain("Что поставим")
    expect(html).not.toContain("Продолжить с закладки")
  })

  it("keeps recent ongoing stories first and treats legacy last chapters as a finale", () => {
    const state = normalizeAppState({ progress: {
      "jane-eyre": { bookmark: chapter(38), letter: { chapter: 3, text: "Письмо из прошлого" }, lastActiveAt: "2026-12-27" },
      "the-prestige": { status: "finished", lastActiveAt: "2026-12-28" },
      "little-prince": { bookmark: chapter(2), lastActiveAt: "2026-12-22" },
      "severance": { bookmark: { kind: "episode", season: 2, episode: 1, label: "S02E01" }, lastActiveAt: "2026-12-23" },
      "arrival": defaultWorkProgress("arrival"),
    } })
    const before = serializeState(state)
    const items = roomShelf(state)
    expect(items.map(item => item.work.id)).toEqual(["severance", "little-prince", "arrival", "the-prestige", "jane-eyre"])
    expect(items[0]).toMatchObject({ stage: "active", position: "Сезон 2 · серия 1", percent: 53 })
    expect(items[2]).toMatchObject({ stage: "planned", href: "/work/arrival", percent: null })
    expect(items[3]).toMatchObject({ stage: "done", position: "Просмотрено" })
    expect(items[4]).toMatchObject({ stage: "done", letter: "Письмо можно открыть", action: "Обсудить финал" })
    expect(items[4].href).toContain("tab=companion")
    expect(items[4].path).toContain("tab=path")
    expect(JSON.stringify(items)).not.toContain("Письмо из прошлого")
    expect(serializeState(state)).toBe(before)
  })

  it("uses notes for membership without unlocking chapters or searching private text", () => {
    const state = normalizeAppState({ notes: [note, { ...note, id: "trash", workId: "arrival", deletedAt: note.createdAt }] })
    expect(state.notes[0]).toMatchObject(note)
    const shelf = roomShelf(state)
    expect(shelf).toHaveLength(1)
    expect(shelf[0]).toMatchObject({ stage: "planned", href: "/work/jane-eyre", percent: null })
    expect(filterShelf(shelf, { kind: "book", stage: "planned", query: "Бронте ДЖЕЙН" })).toHaveLength(1)
    expect(filterShelf(shelf, { kind: "all", stage: "all", query: "мысль" })).toHaveLength(0)
    expect(filterShelf(shelf, { kind: "film", stage: "planned", query: "" })).toHaveLength(0)
    expect(filterShelf(shelf, { kind: "book", stage: "active", query: "" })).toHaveLength(0)
    const html = renderToStaticMarkup(<RoomDiary notes={[note]} />)
    expect(html).toContain("#note-desk")
    expect(html).toContain("Сделать открытку")
    expect(html).not.toContain("<canvas")
  })

  it("keeps every saved format distinct, including a book and film with the same name", () => {
    const planned = Object.fromEntries(works.map(work => [work.id, defaultWorkProgress(work.id)]))
    const shelf = roomShelf({ ...defaultState, progress: planned })
    expect(shelf).toHaveLength(works.length)
    expect(shelf.every(row => row.stage === "planned" && row.percent === null)).toBe(true)
    expect(filterShelf(shelf, { kind: "all", stage: "planned", query: "гарри поттер" })).toHaveLength(2)
    expect(filterShelf(shelf, { kind: "film", stage: "planned", query: "гарри поттер" })[0].work.id).toBe("harry-potter-film")
  })
})
