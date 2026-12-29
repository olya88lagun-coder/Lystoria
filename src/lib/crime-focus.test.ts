import { expect, it } from "vitest"
import { existsSync } from "node:fs"
import { crimeChapters } from "./crime-chapters"
import { crimeChapterImage } from "./crime-art"
import { buildWorldPayload } from "./world-payload"
import { openCrimeFocus } from "./worlds/crime-focus"
import { crimeWorld } from "./worlds/crime-and-punishment"

const ch = (index: number) => ({ kind: "chapter" as const, index, label: crimeChapters[index - 1]?.label ?? "Начало" })
const payload = (index: number) => buildWorldPayload("crime-and-punishment", ch(index), {
  "crime-and-punishment": { access: "owned", source: "test" },
})

it("gives each of the 41 chapters one personal step, a sourced line and a changing move", () => {
  const pages = openCrimeFocus(41)
  expect(pages).toHaveLength(41)
  expect(pages.map(page => page.chapter)).toEqual(crimeChapters.map(chapter => chapter.index))
  expect(new Set(pages.map(page => page.question)).size).toBe(41)
  expect(new Set(pages.map(page => page.line)).size).toBe(41)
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
  const all = openCrimeFocus(41)
  expect(all[2].people).toContain("nastasya")
  expect(payload(2).unlocked.characters.some(person => person.id === "nastasya")).toBe(false)
  expect(payload(3).unlocked.characters.some(person => person.id === "nastasya")).toBe(true)
  expect(openCrimeFocus(0)).toEqual([])
  expect(openCrimeFocus(42)).toEqual(all)
  for (let chapter = 41; chapter >= 0; chapter--) {
    expect(openCrimeFocus(chapter)).toEqual(all.slice(0, chapter))
    expect(payload(chapter).crimeFocus).toEqual(all.slice(0, chapter))
  }
  expect(JSON.stringify(payload(0))).not.toMatch(/Лазар|Порфирий|убийц/)
  expect(JSON.stringify(payload(6))).not.toMatch(/Арестанта привели|Лазар|явк/)
  expect(payload(18).crimeFocus?.some(page => page.people.includes("porfiry"))).toBe(false)
  expect(payload(19).crimeFocus?.at(-1)?.people).toContain("porfiry")
  expect(payload(23).unlocked.places.map(place => place.id)).not.toContain("sonya-room")
  expect(payload(38).unlocked.places.map(place => place.id)).not.toContain("office")
})

it("links each step only to people and places already open, and uses 41 distinct chapter pictures", () => {
  const unlockedAt = (id: string, kind: "characters" | "places") => {
    const item = crimeWorld[kind].find(entry => entry.id === id)
    return item?.unlockedAt.kind === "chapter" ? item.unlockedAt.index : 99
  }
  const seen = new Set<string>()
  for (const page of openCrimeFocus(41)) {
    expect(page.people.length).toBeGreaterThan(0)
    for (const id of page.people) expect(unlockedAt(id, "characters")).toBeLessThanOrEqual(page.chapter)
    if (page.place) expect(unlockedAt(page.place, "places")).toBeLessThanOrEqual(page.chapter)
    const data = payload(page.chapter)
    const image = crimeChapterImage(page.chapter, data)
    expect(image?.src, `chapter ${page.chapter}`).toBeTruthy()
    expect(seen.has(image!.src)).toBe(false)
    expect(existsSync(`content/media${image!.src}`)).toBe(true)
    seen.add(image!.src)
    if (page.image) {
      expect(existsSync(`content/media${page.image.src}`)).toBe(true)
      expect(page.image.alt.length).toBeGreaterThan(12)
    }
  }
})
