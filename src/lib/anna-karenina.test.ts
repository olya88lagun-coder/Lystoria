import { expect, it } from "vitest"
import { existsSync } from "node:fs"
import { annaChapters } from "./anna-chapters"
import { buildWorldPayload } from "./world-payload"
import { guestFreeGrants } from "./guest-access"
import { readingEdition, readingUnitLabel, readingUnitNumber } from "./reading-editions"

it("uses numbering within each of the eight parts", () => {
  expect(annaChapters).toHaveLength(239)
  expect(annaChapters[34].label).toBe("Часть II · глава 1")
  expect(annaChapters[238].label).toBe("Часть VIII · глава 19")
  expect(readingEdition("anna-karenina").groups).toHaveLength(8)
  expect(readingUnitLabel("anna-karenina", 35)).toBe("Часть II · глава 1")
  expect(readingUnitNumber("anna-karenina", 35)).toBe(1)
})

it("reveals each side of a comparison only after its chapter", () => {
  const at = (index: number) => buildWorldPayload("anna-karenina", {
    kind: "chapter", index, label: annaChapters[index - 1]?.label ?? "Начало",
  }, guestFreeGrants()).education
  expect(at(0)?.creationStory).toHaveLength(2)
  expect(at(0)?.study?.parallels).toHaveLength(0)
  expect(at(18)?.study?.parallels.find(entry => entry.id === "stations")?.b).toEqual({ locked: true, chapter: 220 })
  expect(JSON.stringify(at(219))).not.toContain("Последняя поездка")
  expect(at(220)?.study?.parallels.find(entry => entry.id === "stations")?.b).toMatchObject({ label: "Последняя поездка" })
  expect(at(238)?.study?.debates.some(entry => entry.id === "levin-ending")).toBe(false)
  expect(at(239)?.study?.debates.some(entry => entry.id === "levin-ending")).toBe(true)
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
  expect(art).toHaveLength(23)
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

it("reveals the expanded cast, connections, glossary and essays at their reading boundaries", () => {
  const grants = guestFreeGrants()
  const at = (index: number) => buildWorldPayload("anna-karenina", {
    kind: "chapter", index, label: annaChapters[index - 1]?.label ?? "Начало",
  }, grants)
  const complete = at(239)
  expect(complete.totals).toEqual({ characters: 16, places: 7 })
  for (const [index, characters, words, essays] of [
    [20, 7, 6, 1],
    [239, 16, 40, 6],
  ]) {
    const current = at(index)
    expect(current.unlocked.characters).toHaveLength(characters)
    expect(current.education?.glossary).toHaveLength(words)
    expect(current.education?.essays).toHaveLength(essays)
  }
  expect(complete.world?.relations).toHaveLength(20)
  expect(at(1).world?.relations).toHaveLength(1)
  expect(at(63).education?.essays).toHaveLength(2)
  expect(at(149).education?.essays).toHaveLength(3)
  expect(at(220).education?.essays).toHaveLength(4)
  expect(at(238).education?.essays).toHaveLength(4)

  const visibleAt = (index: number, entry: { unlockedAt?: { kind: string; index?: number } }) =>
    entry.unlockedAt?.kind === "chapter" && (entry.unlockedAt.index ?? Infinity) <= index
  for (const { index } of annaChapters) {
    const current = at(index)
    const openCast = current.unlocked.characters.map(character => character.id)
    expect(current.unlocked.characters).toEqual(complete.unlocked.characters.filter(entry => visibleAt(index, entry)))
    expect(current.world?.relations).toEqual(complete.world?.relations.filter(entry => visibleAt(index, entry)))
    expect(current.world?.relations.every(({ from, to }) => openCast.includes(from) && openCast.includes(to))).toBe(true)
    expect(current.education?.glossary).toEqual(complete.education?.glossary.filter(entry => visibleAt(index, entry)))
    expect(current.education?.essays).toEqual(complete.education?.essays.filter(entry => visibleAt(index, entry)))
  }
})
