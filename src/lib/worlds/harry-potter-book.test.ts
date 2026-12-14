import { existsSync } from "node:fs"
import { expect, it } from "vitest"
import { guestFreeGrants } from "@/lib/guest-access"
import { normalizeBookmarkForWork } from "@/lib/progress-server"
import { buildWorldPayload } from "@/lib/world-payload"
import { harryPotterBookWorld } from "./harry-potter-book"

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
  expect(harryPotterBookWorld.characters).toHaveLength(29)
  expect(harryPotterBookWorld.characters.every(character => Boolean(character.portrait?.imageSrc))).toBe(true)
  const paths = [
    "/places/harry-potter-book/map.webp",
    harryPotterBookWorld.atmosphere?.imageSrc,
    ...harryPotterBookWorld.places.map(place => place.imageSrc),
    ...harryPotterBookWorld.characters.map(character => character.portrait?.imageSrc),
    ...harryPotterBookWorld.chapterIllustrations!.map(art => `/places/${id}/${art.src}`),
  ]
  for (const path of paths) {
    if (path) expect(existsSync(`content/media${path}`), path).toBe(true)
  }
})
