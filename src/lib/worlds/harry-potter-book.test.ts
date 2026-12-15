import { existsSync } from "node:fs"
import { expect, it } from "vitest"
import { guestFreeGrants } from "@/lib/guest-access"
import { normalizeBookmarkForWork } from "@/lib/progress-server"
import { readingEdition } from "@/lib/reading-editions"
import { buildWorldPayload } from "@/lib/world-payload"
import { getClassicEducation, getWorld } from "@/lib/worlds"

const id = "harry-potter-book"
const chapter = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const payload = (index: number) => buildWorldPayload(id, chapter(index), guestFreeGrants())

it("supports seventeen novel chapters and keeps the film separate", () => {
  expect(payload(0).depth).toBe(true)
  expect(payload(17).chapterGuides).toHaveLength(17)
  expect(normalizeBookmarkForWork(id, chapter(18))).toBeNull()
  expect(normalizeBookmarkForWork("harry-potter-film", chapter(1))).toBeNull()
})

it("sends only the street preview before reading and gates the rest on the server", () => {
  for (let index = 0; index <= 17; index++) {
    const view = payload(index)
    expect(view.unlocked.chapterGuides).toHaveLength(index)
    expect(view.world?.chapterIllustrations?.map(art => art.index))
      .toEqual([1, 5, 6, 7, 12, 15].filter(art => art <= Math.max(index, 1)))
    expect(Boolean(view.education?.quiz)).toBe(index === 17)
  }
  expect(JSON.stringify(payload(0))).not.toMatch(/Вернон|diagon-alley\.webp|quirrell\.webp/)
  expect(JSON.stringify(payload(16))).not.toContain("Снейп пытался защитить Гарри")
  expect(JSON.stringify(payload(17))).toContain("Снейп пытался защитить Гарри")
  expect(JSON.stringify(payload(1))).not.toMatch(/mirror\.webp|Рон Уизли|Снейп пытался защитить Гарри/)
})

it("ships the book illustrations at their referenced media paths", () => {
  const world = getWorld(id)!
  expect(world.characters).toHaveLength(29)
  expect(world.characters.every(character => Boolean(character.portrait?.imageSrc))).toBe(true)
  const paths = [
    "/places/harry-potter-book/map.webp",
    world.atmosphere?.imageSrc,
    ...world.places.map(place => place.imageSrc),
    ...world.characters.map(character => character.portrait?.imageSrc),
    ...world.chapterIllustrations!.map(art => `/places/${id}/${art.src}`),
  ]
  for (const path of paths) {
    if (path) expect(existsSync(`content/media${path}`), path).toBe(true)
  }
})

it("opens mixed understanding and school education only at the finale", () => {
  expect(readingEdition(id).quizMode).toBe("mixed")
  expect(payload(16).world?.understandingCheck).toBeUndefined()
  expect(payload(17).world?.understandingCheck?.questions).toHaveLength(6)
  const questions = payload(17).world!.understandingCheck!.questions
  expect(questions.filter(q => q.kind === "observation")).toHaveLength(4)
  expect(questions.filter(q => q.kind === "reflection")).toHaveLength(2)
  for (const q of questions) {
    expect(payload(17).unlocked.confusionNodes.some(n => n.id === q.topicId)).toBe(true)
  }
  const edu = getClassicEducation(id)!
  expect(edu.glossary.length).toBeGreaterThanOrEqual(12)
  expect(edu.quiz?.questions).toHaveLength(8)
  expect(edu.study?.parallels.length).toBeGreaterThanOrEqual(1)
  expect(payload(17).education?.quiz?.questions).toHaveLength(8)
  expect(payload(1).education?.quiz).toBeNull()
  const byId = Object.fromEntries(getWorld(id)!.places.map(p => [p.id, p.map]))
  expect(byId["privet-drive"]).toEqual({ x: 14, y: 82 })
  expect(byId["diagon-alley"]).toEqual({ x: 68, y: 52 })
  expect(byId.platform).toEqual({ x: 48, y: 72 })
  expect(byId.hogwarts).toEqual({ x: 78, y: 22 })
  expect(byId["great-hall"]).toEqual({ x: 86, y: 32 })
  expect(byId.forest).toEqual({ x: 90, y: 48 })
})
