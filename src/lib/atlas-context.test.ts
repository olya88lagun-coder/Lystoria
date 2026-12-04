import { expect, it } from "vitest"
import { getPlaceContext } from "./atlas"
import { getWorld } from "./worlds"
import { redactWorldForBookmark } from "./world-redact"
import { isUnlocked } from "./bookmark"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const world = getWorld("master-and-margarita")!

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
