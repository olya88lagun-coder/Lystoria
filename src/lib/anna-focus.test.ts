import { expect, it } from "vitest"
import { existsSync } from "node:fs"
import { annaChapters } from "./anna-chapters"
import { openAnnaFocus } from "./worlds/anna-focus"
import { annaWorld } from "./worlds/anna-karenina"

it("gives each chapter a personal prompt and its own line from the novel", () => {
  const pages = openAnnaFocus(239)
  expect(new Set(pages.map(p => p.question)).size).toBe(239)
  expect(new Set(pages.map(p => p.line)).size).toBe(239)
  expect(pages.filter(p => p.mode === "views").length).toBeGreaterThan(50)
  for (const page of pages) {
    expect(page.question).toMatch(/\?$/)
    expect(page.line?.trim().length).toBeGreaterThan(10)
    expect(["detail", "pause", "choice", "views", "echo"]).toContain(page.mode)
    if (page.mode === "views") {
      const views = page.views!
      expect(new Set(views.map(v => v.id)).size).toBeGreaterThan(1)
      expect(new Set(views.map(v => v.question)).size).toBe(views.length)
      for (const view of views) {
        expect(page.people).toContain(view.id)
        expect(view.text.length).toBeGreaterThan(10)
      }
    }
    if (page.mode === "echo") {
      expect(page.echo).toBeGreaterThan(0)
      expect(page.echo).toBeLessThan(page.chapter)
    }
  }
})

it("keeps the added paintings on their own pages, including the journey to the station", () => {
  const pages = openAnnaFocus(239)
  const plates = pages.flatMap(page => page.image ? [page.image] : [])
  expect(plates.length).toBeGreaterThanOrEqual(64)
  expect(new Set(plates.map(plate => plate.src)).size).toBe(plates.length)
  expect(pages[218].image).toBeDefined()
  for (const { src, alt } of plates) {
    expect(existsSync(`content/media${src}`), src).toBe(true)
    expect(alt.length).toBeGreaterThan(10)
  }
})

it("opens exactly the readings through each bookmark, including after moving back", () => {
  const all = openAnnaFocus(239)
  expect(all.map(entry => entry.chapter)).toEqual(annaChapters.map(entry => entry.index))
  expect(annaWorld.confusionNodes.map(node => node.id)).toEqual(all.map(entry => `reading-${entry.chapter}`))
  expect(openAnnaFocus(240)).toEqual(all)
  for (let chapter = 239; chapter >= 0; chapter--) {
    expect(openAnnaFocus(chapter)).toEqual(all.slice(0, chapter))
  }
  expect(openAnnaFocus(-1)).toEqual([])
  expect(openAnnaFocus(NaN)).toEqual([])
})

it("links each scene only to people and places already revealed in that chapter", () => {
  for (const { chapter, people, place } of openAnnaFocus(239)) {
    const label = `Chapter ${chapter}`
    expect(people.length, label).toBeGreaterThan(0)
    expect(new Set(people).size, label).toBe(people.length)
    for (const id of people) {
      const at = annaWorld.characters.find(person => person.id === id)?.unlockedAt
      expect(at?.kind === "chapter" && at.index <= chapter, `${label}: ${id}`).toBe(true)
    }
    if (place !== undefined) {
      const at = annaWorld.places.find(item => item.id === place)?.unlockedAt
      expect(at?.kind === "chapter" && at.index <= chapter, `${label}: ${place}`).toBe(true)
    }
  }
})

it("offers two short, distinct reader responses per question, without recycled lines", () => {
  const seen = new Set<string>()
  for (const { chapter, choices } of openAnnaFocus(239)) {
    const question = annaWorld.confusionNodes[chapter - 1].discussionQuestion
    expect(question).toBeTruthy()
    expect(choices).toHaveLength(2)
    for (const choice of choices) {
      const label = `Chapter ${chapter}: ${choice}`
      const words = choice.toLowerCase().replaceAll("ё", "е").match(/[а-я]+(?:-[а-я]+)*/g) ?? []
      expect(choice, label).toBe(choice.trim())
      expect(words.length, label).toBeGreaterThanOrEqual(2)
      expect(words.length, label).toBeLessThanOrEqual(9)
      expect(choice, label).not.toMatch(/\?|правильный ответ|не знаю|затрудняюсь ответить/i)
      expect(seen.has(words.join(" ")), label).toBe(false)
      seen.add(words.join(" "))
    }
  }
})

it("keeps Kitty's view of the ball and distinguishes the rider from the spectators", () => {
  const scene = (chapter: number) => openAnnaFocus(chapter).at(-1)!
  expect(scene(23).people[0]).toBe("kitty")
  expect(scene(23).place).toBe("ballroom")
  expect(scene(23).choices.join(" ")).toMatch(/мазурк|танц|взгляд/i)
  expect(scene(59).place).toBe("racecourse")
  expect(scene(59).people[0]).toBe("vronsky")
  expect(scene(62).place).toBe("racecourse")
  expect(scene(62).people).toEqual(expect.arrayContaining(["anna", "karenin"]))
})

it("keeps later scenes out of earlier answers, not just out of the atlas links", () => {
  const responses = (chapter: number) => openAnnaFocus(chapter).flatMap(entry => entry.choices).join(" ")
  expect(responses(17)).not.toMatch(/мазурк|метел[ьи]|вдова/i)
  expect(responses(54)).not.toMatch(/Фру-Фру/i)
  expect(responses(113)).not.toMatch(/мелом|инициал/i)
  expect(responses(173)).not.toMatch(/Воздвиженск/i)
  expect(responses(219)).not.toMatch(/Обираловк|добровольц/i)
  const scene = (chapter: number) => openAnnaFocus(chapter).at(-1)!
  expect(scene(220).place).toBe("obiralovka")
  expect(scene(239).people[0]).toBe("levin")
})
