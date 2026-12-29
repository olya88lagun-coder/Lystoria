import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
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

it("finds Arrival with each world filter and shows the actual scope", () => {
  for (const filters of [{ readyWorld: true }, { level: "world" as const }, { readyWorld: true, level: "world" as const }]) {
    const entry = filterCatalog(catalogEntries(), { ...filters, kind: "film" }).find(item => item.workId === "arrival")
    expect(catalogReadinessLabel(entry!)).toBe("Мир создан")
    expect(entry?.coverage).toContain("13 иллюстраций")
    expect(entry?.materials).toContain("Две линии событий")
  }
})

it("keeps the two sequences distinct and connects all questions to scenes", () => {
  const { timeline, characters, places, confusionNodes, understandingCheck } = arrivalWorld
  expect(timeline.filter(e => e.axis === "chronology")).toHaveLength(9)
  expect(timeline.filter(e => e.axis === "film-order")).toHaveLength(7)
  expect(new Set(timeline.map(e => e.id)).size).toBe(timeline.length)
  for (const event of timeline) {
    for (const id of event.characterIds ?? []) expect(characters.some(c => c.id === id)).toBe(true)
    for (const id of event.placeIds ?? []) expect(places.some(p => p.id === id)).toBe(true)
  }
  const questions = understandingCheck!.questions
  expect(questions.filter(q => q.kind === "reflection")).toHaveLength(2)
  for (const q of questions) {
    expect(confusionNodes.some(node => node.id === q.topicId)).toBe(true)
    if (q.kind === "reflection") expect(q).not.toHaveProperty("correctId")
    else expect(q.options.map(o => o.id)).toContain(q.correctId)
  }
})
