import { expect, it } from "vitest"
import { arrivalWorld } from "@/lib/worlds/arrival"
import { arrivalCompletedBookmark, canOpenArrivalAnalysis } from "@/lib/arrival-workspace"
import { buildWorldPayload } from "@/lib/world-payload"
import { resolveDiscussionTarget } from "@/lib/discussion-target"
import { getWork } from "@/lib/works"

it("keeps Arrival spoilers closed until the verified full-view bookmark", () => {
  expect(getWork("arrival")?.hasWorld).toBe(true)
  expect(getWork("arrival")?.headerSrc).toBe("/places/arrival/header.webp")
  expect(canOpenArrivalAnalysis({ kind: "timecode", seconds: 7000, label: "На 1 ч 56 мин" })).toBe(false)
  expect(canOpenArrivalAnalysis(arrivalCompletedBookmark())).toBe(true)
})

it("opens the illustrated cast, places, analyses and quiz only after full viewing", () => {
  const empty = buildWorldPayload("arrival", { kind: "timecode", seconds: 0, label: "Начало" }, { arrival: { access: "owned", source: "test" } })
  expect(empty.unlocked.characters).toHaveLength(0)
  expect(empty.world?.confusionNodes ?? []).toHaveLength(0)

  const full = arrivalCompletedBookmark()
  const payload = buildWorldPayload("arrival", full, { arrival: { access: "owned", source: "test" } })
  expect(payload.world?.characters).toHaveLength(6)
  expect(payload.world?.places).toHaveLength(6)
  expect(payload.world?.confusionNodes).toHaveLength(7)
  expect(payload.world?.understandingCheck?.questions).toHaveLength(6)
  expect(payload.unlocked.characters).toHaveLength(6)
  for (const person of arrivalWorld.characters) {
    expect(resolveDiscussionTarget(arrivalWorld, full, { kind: "character", id: person.id })?.label).toBe(person.name)
  }
  for (const place of arrivalWorld.places) {
    expect(resolveDiscussionTarget(arrivalWorld, full, { kind: "place", id: place.id })?.label).toBe(place.name)
  }
})
