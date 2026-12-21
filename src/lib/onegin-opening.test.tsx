import { describe, expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { buildWorldPayload } from "./world-payload"
import { normalizeAppState } from "./storage"
import { readingEdition } from "./reading-editions"
import { SchoolOverview } from "@/components/school-book-chrome"
import { OneginOpening } from "@/components/onegin-opening"

vi.mock("./work-world-context", () => ({ useWorkWorld: () => ({ payload: null }) }))

const id = "eugene-onegin"
const chapter = (index: number) => ({ kind: "chapter" as const, index, label: String(index) })
const lesson = (index: number) => buildWorldPayload(id, chapter(index), { [id]: { access: "owned", source: "test" } }).education?.stanzaLesson
const noop = () => {}
const overview = (workId: string) => renderToStaticMarkup(<SchoolOverview workId={workId} chapter={0}
  onBegin={noop} onWorld={noop} onDiscuss={noop} onRecords={noop} onStudy={noop} onFinish={noop} />)

describe("Onegin reading pilot", () => {
  it("ships gallery descriptions only from the server and only up to the current chapter", () => {
    expect(readingEdition(id).chapterCovers).toHaveLength(0)
    for (const index of [0, 1, 6, 8, 0]) {
      const world = buildWorldPayload(id, chapter(index), { [id]: { access: "owned", source: "test" } }).world
      expect(world?.chapterIllustrations?.map(art => art.index)).toEqual(Array.from({ length: index }, (_, i) => i + 1))
    }
  })
  it("shows an independent dilemma before reading and only the available version of a note", () => {
    const base = { workId: id, createdAt: "2026-12-21", origin: "onegin-opening" as const }
    const notes = [
      { ...base, id: "1", bookmark: chapter(8), text: "Поздняя заметка" },
      { ...base, id: "2", bookmark: chapter(0), text: "Из корзины", deletedAt: "2026-12-22" },
      { ...base, id: "3", bookmark: chapter(0), text: "Мысль до чтения" },
    ]
    const render = (index: number) => renderToStaticMarkup(
      <OneginOpening chapter={index} lesson={lesson(index)} notes={notes} onSave={() => true} onRecords={noop} />)
    expect(render(0)).toContain("другу")
    expect(render(0)).not.toMatch(/подушки|повеса|Поздняя заметка|Из корзины/)
    expect(render(1)).toContain("Ему подушки поправлять")
    expect(render(1)).toContain("Мысль до чтения")
    expect(render(1)).not.toMatch(/Поздняя заметка|Из корзины/)
    expect(render(8)).toContain("Поздняя заметка")
  })
  it("gates both lines of stanza II and the reading together, including rollback", () => {
    expect(lesson(0)).toBeNull()
    for (const index of [1, 6, 8]) {
      expect(lesson(index)?.opening?.lines).toEqual(["Так думал молодой повеса,", "Летя в пыли на почтовых,"])
      expect(lesson(index)?.opening?.observation).toContain("в дороге")
      expect(lesson(index)?.opening?.source).toMatch(/0836-01\.htm$/)
      expect(lesson(index)?.reveal?.lines.slice(-4)[0]).toContain("Ему подушки поправлять")
    }
    expect(lesson(0)).toBeNull()
  })
  it("offers a separate finish confirmation only for Onegin", () => {
    expect(overview(id)).toContain("Уже прочитано")
    expect(overview(id)).toContain("Сейчас читаю")
    expect(overview("crime-and-punishment")).not.toContain("Уже прочитано")
  })
  it("keeps the optional origin across reload and accepts older notes", () => {
    const note = { workId: id, text: "Мысль", bookmark: chapter(0), createdAt: "2026-12-21" }
    const { notes } = normalizeAppState({ notes: [{...note, id:"1", origin:"onegin-opening"}, {...note, id:"2"}, {...note, id:"3", origin:"other"}] })
    expect(notes.map(n => n.origin)).toEqual(["onegin-opening", undefined, undefined])
  })
})
