import { assert, expect, it } from "vitest"
import packScenes from "../../content-packs/anna-karenina/scenes.json"
import { annaChapters, annaParts } from "./anna-chapters"
import { guestFreeGrants } from "./guest-access"
import { buildWorldPayload } from "./world-payload"

const grants = guestFreeGrants()
const at = (index: number) => buildWorldPayload("anna-karenina", {
  kind: "chapter", ...annaChapters[index - 1],
}, grants)

it("orders distinct scenes across all eight parts and opens each at its chapter", () => {
  const scenes = at(239).education?.study?.scenes ?? []
  expect(new Set(scenes.map(scene => scene.id)).size).toBe(scenes.length)
  const chapters = scenes.map(scene => scene.chapter)
  expect(chapters).toEqual([...chapters].sort((a, b) => a - b))
  for (const { start, end } of annaParts) {
    expect(chapters.some(index => index >= start && index <= end)).toBe(true)
  }
  for (const scene of scenes) {
    const opened = at(scene.chapter).education?.study?.scenes?.find(item => item.id === scene.id)
    expect(opened).toEqual({
      ...scene, interpretation: scene.interpretationChapter > scene.chapter ? "" : scene.interpretation,
    })
  }
})

it("pairs each new scene with available art, a chapter source and distinct eyewitnesses", () => {
  const chapters = [4, 13, 18, 41, 65, 83, 97, 114, 118, 154, 162, 172, 185, 199, 210, 225, 239]
  for (const index of chapters) {
    const chapter = annaChapters[index - 1]
    const scene = packScenes.find(entry => entry.chapter === index)
    assert.isDefined(scene, chapter.label)
    expect(scene.unlockedAt).toEqual({ kind: "chapter", ...chapter })
    expect(scene.interpretationChapter).toBe(index)
    const volume = index <= 124 ? 18 : 19
    expect(scene.source).toEqual({
      label: `Толстой · ${chapter.label} · том ${volume}`,
      url: `https://tolstoy.ru/online/90/${volume}/`,
    })

    const payload = at(index)
    expect(payload.education?.study?.scenes).toContainEqual(scene)
    const { characters, places } = payload.unlocked
    const portrait = characters.find(person => person.portrait?.imageSrc === scene.imageSrc)
    if (!portrait) expect(places.map(place => place.imageSrc)).toContain(scene.imageSrc)
    expect(scene.imageAlt.trim()).not.toBe("")
    const dimensions = portrait ? [640, 800] : scene.imageSrc.endsWith("/header.webp") ? [1536, 1024] : [1200, 800]
    expect([scene.imageWidth, scene.imageHeight]).toEqual(dimensions)

    const witnesses = scene.witnesses ?? []
    expect([83, 185, 239].includes(index) ? [0] : [2, 3]).toContain(witnesses.length)
    expect(new Set(witnesses.map(witness => witness.characterId)).size).toBe(witnesses.length)
    for (const witness of witnesses) {
      expect(characters.map(person => person.id)).toContain(witness.characterId)
      expect(witness.observation.trim()).not.toBe("")
    }
  }
})
