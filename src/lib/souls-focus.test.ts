import { expect, it } from "vitest"
import { existsSync } from "node:fs"
import { soulsChapters } from "./souls-chapters"
import { soulsChapterImage } from "./souls-art"
import { buildWorldPayload } from "./world-payload"
import { openSoulsFocus } from "./worlds/souls-focus"
import { soulsWorld } from "./worlds/dead-souls"
import { soulsLines } from "./worlds/souls-lines"

const ch = (index: number) => ({ kind: "chapter" as const, index, label: soulsChapters[index - 1]?.label ?? "Начало" })
const payload = (index: number) => buildWorldPayload("dead-souls", ch(index), {
  "dead-souls": { access: "owned", source: "test" },
})

it("gives each of the 11 chapters one personal step, a sourced line and a changing move", () => {
  const pages = openSoulsFocus(11)
  expect(pages).toHaveLength(11)
  expect(pages.map(page => page.chapter)).toEqual(soulsChapters.map(chapter => chapter.index))
  expect(new Set(pages.map(page => page.question)).size).toBe(11)
  expect(new Set(pages.map(page => page.line)).size).toBe(11)
  for (const [index, page] of pages.entries()) {
    expect(page.question).toMatch(/\?$/)
    expect(page.line).toBe(soulsLines[page.chapter])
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

it("opens only the steps already read and keeps later estates closed", () => {
  const all = openSoulsFocus(11)
  expect(openSoulsFocus(0)).toEqual([])
  expect(openSoulsFocus(12)).toEqual(all)
  for (let chapter = 11; chapter >= 0; chapter--) {
    expect(openSoulsFocus(chapter)).toEqual(all.slice(0, chapter))
    expect(payload(chapter).soulsFocus).toEqual(all.slice(0, chapter))
  }
  expect(JSON.stringify(payload(0))).not.toMatch(/Коробочк|Плюшкин|Копейкин|тройка|тройк/)
  expect(JSON.stringify(payload(2))).not.toMatch(/Коробочк|Плюшкин|Копейкин|куда ж несешься/)
  expect(payload(2).unlocked.places.map(place => place.id)).not.toContain("korobochka")
  expect(payload(3).unlocked.places.map(place => place.id)).toContain("korobochka")
  expect(payload(5).unlocked.characters.map(person => person.id)).not.toContain("plyushkin")
  expect(payload(6).unlocked.characters.map(person => person.id)).toContain("plyushkin")
  expect(payload(10).soulsFocus?.some(page => page.image?.src.includes("troika"))).toBe(false)
  expect(payload(11).soulsFocus?.at(-1)?.image?.src).toContain("troika")
  expect(payload(10).education?.quiz).toBeNull()
  expect(payload(11).world?.understandingCheck).toBeTruthy()
})

it("links each step only to people and places already open, and never repeats the previous picture", () => {
  const unlockedAt = (id: string, kind: "characters" | "places") => {
    const item = soulsWorld[kind].find(entry => entry.id === id)
    return item?.unlockedAt.kind === "chapter" ? item.unlockedAt.index : 99
  }
  let previous: string | undefined
  for (const page of openSoulsFocus(11)) {
    expect(page.people.length).toBeGreaterThan(0)
    for (const id of page.people) expect(unlockedAt(id, "characters")).toBeLessThanOrEqual(page.chapter)
    if (page.place) expect(unlockedAt(page.place, "places")).toBeLessThanOrEqual(page.chapter)
    const data = payload(page.chapter)
    const image = soulsChapterImage(page.chapter, data)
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
