import { expect, it } from "vitest"
import { existsSync } from "node:fs"
import { moonChapters } from "./master-book-chapters"
import { moonChapterImage } from "./master-book-art"
import { buildWorldPayload } from "./world-payload"
import { openMasterFocus } from "./worlds/master-book-focus"
import { masterAndMargaritaWorld } from "./worlds/master-and-margarita"

const ch = (index: number) => ({ kind: "chapter" as const, index, label: moonChapters[index - 1]?.label ?? "Начало" })
const payload = (index: number) => buildWorldPayload("master-and-margarita", ch(index), {
  "master-and-margarita": { access: "owned", source: "test" },
})

it("gives each of the 33 chapters one personal step, a sourced line and a changing move", () => {
  const pages = openMasterFocus(33)
  expect(pages).toHaveLength(33)
  expect(pages.map(page => page.chapter)).toEqual(moonChapters.map(chapter => chapter.index))
  expect(new Set(pages.map(page => page.question)).size).toBe(33)
  expect(new Set(pages.map(page => page.line)).size).toBe(33)
  expect(pages.filter(page => page.mode === "views").length).toBeGreaterThan(8)
  for (const [index, page] of pages.entries()) {
    expect(page.question).toMatch(/\?$/)
    expect(page.line?.trim().length).toBeGreaterThan(12)
    expect(page.title.length).toBeGreaterThan(4)
    expect(page.observation.length).toBeGreaterThan(40)
    expect(page.choices).toHaveLength(2)
    expect(["detail", "pause", "choice", "views", "echo"]).toContain(page.mode)
    if (index) expect(page.mode).not.toBe(pages[index - 1].mode)
    if (page.mode === "views") {
      expect(page.views?.length).toBeGreaterThan(1)
      for (const view of page.views ?? []) {
        expect(page.people).toContain(view.id)
        expect(view.question).toMatch(/\?$/)
      }
    }
    if (page.mode === "echo") {
      expect(page.echo).toBeGreaterThan(0)
      expect(page.echo).toBeLessThan(page.chapter)
    }
  }
})

it("opens only the steps already read and keeps later voices closed", () => {
  const all = openMasterFocus(33)
  expect(openMasterFocus(0)).toEqual([])
  expect(openMasterFocus(34)).toEqual(all)
  for (let chapter = 33; chapter >= 0; chapter--) {
    expect(openMasterFocus(chapter)).toEqual(all.slice(0, chapter))
    expect(payload(chapter).masterFocus).toEqual(all.slice(0, chapter))
  }
  expect(payload(0).unlocked.characters.map(person => person.name).join(" ")).not.toMatch(/Пилат|Маргарит|Мастер/)
  expect(payload(1).unlocked.characters.map(person => person.name).join(" ")).not.toMatch(/Пилат|Маргарит|Мастер/)
  expect(payload(1).masterFocus?.flatMap(page => page.people).join(" ")).not.toMatch(/pilate|margarita|master/)
  expect(payload(12).masterFocus?.some(page => page.people.includes("master"))).toBe(false)
  expect(payload(13).masterFocus?.at(-1)?.people).toContain("master")
  expect(payload(18).masterFocus?.some(page => page.people.includes("margarita"))).toBe(false)
  expect(payload(19).masterFocus?.at(-1)?.people).toContain("margarita")
  expect(payload(1).unlocked.places.map(place => place.id)).not.toContain("herod-palace")
  expect(payload(15).unlocked.places.map(place => place.id)).not.toContain("bald-mountain")
})

it("links each step only to people and places already open, and never repeats the previous picture", () => {
  const unlockedAt = (id: string, kind: "characters" | "places") => {
    const item = masterAndMargaritaWorld[kind].find(entry => entry.id === id)
    return item?.unlockedAt.kind === "chapter" ? item.unlockedAt.index : 99
  }
  let previous: string | undefined
  for (const page of openMasterFocus(33)) {
    expect(page.people.length).toBeGreaterThan(0)
    for (const id of page.people) expect(unlockedAt(id, "characters")).toBeLessThanOrEqual(page.chapter)
    if (page.place) expect(unlockedAt(page.place, "places")).toBeLessThanOrEqual(page.chapter)
    const data = payload(page.chapter)
    const image = moonChapterImage(page.chapter, data)
    expect(image?.src, `chapter ${page.chapter}`).toBeTruthy()
    expect(image?.src).not.toBe(previous)
    expect(existsSync(`content/media${image!.src}`)).toBe(true)
    previous = image?.src
    if (page.image) {
      expect(existsSync(`content/media${page.image.src}`)).toBe(true)
      expect(page.image.alt.length).toBeGreaterThan(12)
    }
  }
})

it("continues the numbering across parts and keeps the epilogue at bookmark 33", () => {
  expect(moonChapters).toHaveLength(33)
  expect(moonChapters[18]).toMatchObject({ chapter: 19, index: 19, label: "Часть вторая · глава 19" })
  expect(moonChapters[31].label).toBe("Часть вторая · глава 32")
  expect(moonChapters[32]).toMatchObject({ index: 33, label: "Эпилог" })
})

it("links every chapter to a timeline entry without revealing locked content", () => {
  for (const { index } of moonChapters) {
    const { characters, places, timeline } = payload(index).unlocked
    const entries = timeline.filter(item => item.unlockedAt.kind === "chapter" && item.unlockedAt.index === index)
    expect(entries.length, String(index)).toBeGreaterThan(0)
    for (const entry of entries) {
      for (const id of entry.characterIds ?? []) expect(characters.some(c => c.id === id)).toBe(true)
      for (const id of entry.placeIds ?? []) expect(places.some(p => p.id === id)).toBe(true)
    }
  }
  for (const [id, start] of [["behemoth", 4], ["azazello", 7], ["levi", 16], ["hella", 18]] as const) {
    expect(payload(start - 1).unlocked.characters.some(c => c.id === id)).toBe(false)
    const character = payload(start).unlocked.characters.find(c => c.id === id)
    expect(character?.portrait?.imageSrc).toBeTruthy()
    expect(existsSync(`content/media${character?.portrait?.imageSrc}`)).toBe(true)
  }
})
