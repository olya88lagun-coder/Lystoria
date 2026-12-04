import { expect, it } from "vitest"
import { getPlaceContext } from "./atlas"
import { getWorld } from "./worlds"
import { redactWorldForBookmark } from "./world-redact"
import { isUnlocked } from "./bookmark"
import { buildWorldPayload } from "./world-payload"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const world = getWorld("master-and-margarita")!

it("opens new illustrated places only at their reading boundary and removes them on rewind", () => {
  const grants = { "master-and-margarita": { access: "owned" as const, source: "test" } }
  for (const [id, chapter] of [["griboedov", 5], ["clinic", 6], ["master-basement", 13], ["bald-mountain", 16]] as const) {
    const at = buildWorldPayload(world.workId, ch(chapter), grants)
    expect(at.world?.places.find(p => p.id === id)?.imageSrc).toContain(`${id}.jpg`)
    const before = JSON.stringify(buildWorldPayload(world.workId, ch(chapter - 1), grants))
    expect(before).not.toContain(`${id}.jpg`)
    expect(getPlaceContext(world, id, ch(chapter)).events.length).toBeGreaterThan(0)
    expect(getPlaceContext(world, id, ch(chapter - 1))).toEqual({ events: [], characters: [] })
  }
})

it("keeps the clinic and basement participants within the currently read chapter", () => {
  expect(getPlaceContext(world, "clinic", ch(6)).characters.map(p => p.id)).toEqual(["ivan"])
  expect(getPlaceContext(world, "clinic", ch(13)).characters.map(p => p.id)).toContain("master")
  expect(getPlaceContext(world, "master-basement", ch(13)).characters.map(p => p.id)).toEqual(["master"])
  expect(getPlaceContext(world, "master-basement", ch(19)).characters.map(p => p.id)).toContain("margarita")
  expect(getPlaceContext(world, "master-basement", ch(13)).characters.map(p => p.id)).not.toContain("margarita")
})

it("connects the ponds only to events and people already encountered", () => {
  const context = getPlaceContext(world, "patriarch-ponds", ch(1))
  expect(context.events.map(e => e.id)).toEqual(["ponds-dialogue"])
  expect(context.characters.map(c => c.id)).toEqual(["berlioz", "ivan", "woland"])
  expect(getPlaceContext(world, "apartment", ch(1))).toEqual({ events: [], characters: [] })
})
it("removes late events when the reader moves the bookmark back", () => {
  expect(getPlaceContext(world, "patriarch-ponds", ch(3)).events.map(e => e.id)).toContain("berlioz-fate")
  expect(getPlaceContext(world, "patriarch-ponds", ch(1)).events.map(e => e.id)).not.toContain("berlioz-fate")
})
it("strips closed participant and place references from an open event on the server", () => {
  const altered = { ...world, timeline: [{ ...world.timeline[0], characterIds: ["berlioz", "margarita"], placeIds: ["patriarch-ponds", "apartment"] }] }
  const safe = redactWorldForBookmark(altered, ch(1)).timeline[0]
  expect(safe.characterIds).toEqual(["berlioz"])
  expect(safe.placeIds).toEqual(["patriarch-ponds"])
})
it("keeps curated references valid and available at the event's own boundary", () => {
  for (const event of world.timeline) {
    for (const id of event.characterIds ?? []) {
      const character = world.characters.find(c => c.id === id)
      expect(character, event.id).toBeDefined()
      expect(isUnlocked(character!.unlockedAt, event.unlockedAt), event.id).toBe(true)
    }
    for (const id of event.placeIds ?? []) {
      const place = world.places.find(p => p.id === id)
      expect(place, event.id).toBeDefined()
      expect(isUnlocked(place!.unlockedAt, event.unlockedAt), event.id).toBe(true)
    }
  }
})
