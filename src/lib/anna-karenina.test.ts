import { expect, it } from "vitest"
import { existsSync } from "node:fs"
import { annaChapters } from "./anna-chapters"
import { buildWorldPayload } from "./world-payload"
import { guestFreeGrants } from "./guest-access"

it("uses numbering within each of the eight parts", () => {
  expect(annaChapters).toHaveLength(239)
  expect(annaChapters[34].label).toBe("Часть II · глава 1")
  expect(annaChapters[238].label).toBe("Часть VIII · глава 19")
})

it("keeps late scenes, art and the final test behind the reading boundary", () => {
  const at = (index: number) => buildWorldPayload("anna-karenina", {
    kind: "chapter", ...annaChapters[index - 1],
  }, guestFreeGrants())
  const opening = at(1)
  expect(opening.unlocked.confusionNodes.map(scene => scene.id)).toEqual(["reading-1"])
  expect(JSON.stringify(opening)).not.toMatch(/Воздвиженское|haymaking\.webp|Последние минуты/)
  expect(at(238).world?.understandingCheck).toBeUndefined()
  expect(at(239).world?.understandingCheck?.questions).toHaveLength(4)
})

it("returns only the scenes and chapter hints available at each of the 239 bookmarks", () => {
  const grants = guestFreeGrants()
  const at = (index: number) => buildWorldPayload("anna-karenina", {
    kind: "chapter", index, label: annaChapters[index - 1]?.label ?? "Начало",
  }, grants)
  const complete = at(239)
  expect(complete.unlocked.confusionNodes
    .map(scene => scene.unlockedAt.kind === "chapter" ? scene.unlockedAt.index : null))
    .toEqual(annaChapters.map(chapter => chapter.index))
  expect(complete.chapterGuides.every(guide => guide.hint.length > 0)).toBe(true)
  const art = [
    ...complete.unlocked.characters.map(character => ({
      path: character.portrait?.imageSrc, boundary: character.unlockedAt,
    })),
    ...complete.unlocked.places.map(place => ({ path: place.imageSrc, boundary: place.unlockedAt })),
  ]
  expect(art).toHaveLength(15)
  for (const { path, boundary } of art) {
    expect(path).toBeTruthy()
    expect(existsSync(`content/media${path}`)).toBe(true)
    if (boundary.kind !== "chapter" || path?.endsWith("/header.webp")) continue
    expect(JSON.stringify(at(boundary.index - 1))).not.toContain(path)
    expect(JSON.stringify(at(boundary.index))).toContain(path)
  }
  for (let index = 0; index <= 239; index++) {
    const current = at(index)
    const visible = complete.unlocked.confusionNodes.filter(scene => (
      scene.unlockedAt.kind === "chapter" && scene.unlockedAt.index <= index
    ))
    expect(current.unlocked.confusionNodes).toEqual(visible)
    expect(current.world?.confusionNodes).toEqual(visible)
    expect(current.chapterGuides.filter(guide => guide.index > index).every(guide => guide.hint === "")).toBe(true)
  }
  expect(at(1).world?.understandingCheck).toBeUndefined()
})
