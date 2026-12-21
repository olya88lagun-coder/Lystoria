import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { buildWorldPayload } from "./world-payload"
import { normalizeAppState } from "./storage"
import { readingEdition } from "./reading-editions"
import { readingRoute } from "@/components/reading-screens"
import { OneginOpening } from "@/components/onegin-opening"

const id = "eugene-onegin"
const chapter = (index: number) => ({ kind: "chapter" as const, index, label: String(index) })
const lesson = (index: number) => buildWorldPayload(id, chapter(index), { [id]: { access: "owned", source: "test" } }).education?.stanzaLesson
const noop = () => {}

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
  it("offers an individual question and a sourced writing prompt at every boundary", () => {
    for (const index of [0,1,2,3,4,5,6,7,8,3,0]) {
      const payload = buildWorldPayload(id, chapter(index), { [id]: { access: "owned", source: "test" } })
      const education = payload.education!
      const prompts = education.compositionStudio.prompts.filter(p => p.reading)
      expect(prompts).toHaveLength(index)
      expect(new Set(prompts.map(p => p.schoolQuestion)).size).toBe(index)
      prompts.forEach((p,i) => {
        expect(p.reading?.source).toContain("0836-0" + (i + 1) + ".htm")
        expect(p.reading?.choices.length).toBeGreaterThanOrEqual(2)
        expect(payload.unlocked.places.find(place => place.id === p.reading?.placeId)?.imageSrc).toBeTruthy()
        expect(p.unlockedAt).toMatchObject({index:i+1})
      })
    }
    expect(readingRoute("records")).toEqual({screen:"diary"})
    expect(readingRoute("form", "path")).toEqual({screen:"path",detail:"form"})
  })
  it("keeps the optional origin across reload and accepts older notes", () => {
    const note = { workId: id, text: "Мысль", bookmark: chapter(0), createdAt: "2026-12-21" }
    const { notes } = normalizeAppState({ notes: [{...note, id:"1", origin:"onegin-opening"}, {...note, id:"2"}, {...note, id:"3", origin:"other"}] })
    expect(notes.map(n => n.origin)).toEqual(["onegin-opening", undefined, undefined])
  })
  it("ships the investigation only after chapter VI, including after progress rolls back", () => {
    for (const index of [0, 5, 6, 8, 5]) {
      const payload = buildWorldPayload(id, chapter(index), { [id]: { access: "owned", source: "test" } })
      const investigation = payload.education?.compositionStudio.prompts.find(p => p.reading?.investigation)?.reading?.investigation
      expect(investigation?.evidence.length ?? 0).toBe(index >= 6 ? 4 : 0)
    }
  })
})
