import { existsSync } from "node:fs"
import { join } from "node:path"
import { expect, it } from "vitest"
import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { isGuestFreeWorld } from "./guest-access"
import { inceptionWorld as world, inceptionCuts, inceptionLevels } from "./inception-content"
import { inceptionQuiz } from "./inception-quiz"
import { inceptionCompletedBookmark } from "./inception-workspace"
import { resolveDiscussionTarget } from "./discussion-target"
import { isUnlocked } from "./bookmark"
import { getWork } from "./works"

it("keeps the complete illustrated film discoverable and free", () => {
  const work = getWork("inception")!
  expect(work.durationMinutes).toBe(148)
  expect(isGuestFreeWorld(work.id)).toBe(true)
  expect(existsSync(join(process.cwd(), "content/media", work.coverSrc!))).toBe(true)
  const entries = catalogEntries()
  for (const filters of [{ readyWorld: true }, { level: "world" as const }, { readyWorld: true, level: "world" as const }]) {
    const hits = filterCatalog(entries, { ...filters, kind: "film", query: "Начало" })
    const entry = hits.find(e => e.workId === work.id)!
    expect(entry).toBeDefined()
    expect(catalogReadinessLabel(entry)).toBe("Мир создан")
    expect(entry).toMatchObject({ freeMaterials: true, coverage: "8 портретов · 5 мест · 9 разборов и 6 вопросов после полного просмотра" })
    expect(entry.materials).toContain("Проверка понимания")
    expect(entry.materials).toContain("Уровни сна и события")
  }
})

it("connects three simultaneous dreams, all places and every question to a real scene", () => {
  const full = inceptionCompletedBookmark()
  const elapsed = { ...full, label: "На 2 ч 28 мин" }
  const topics = new Set(world.confusionNodes.map(node => node.id))
  const places = new Set(world.places.map(place => place.id))
  const cast = new Set(world.characters.map(c => c.id))
  expect(topics.size).toBe(9)
  expect(places.size).toBe(5)
  expect(cast.size).toBe(10)
  expect(world.relations).toHaveLength(12)
  expect(world.timeline).toHaveLength(9)
  expect(inceptionCuts.map(c => c.id)).toEqual(["music", "bridge", "fall", "water"])
  for (const cut of inceptionCuts) {
    expect(topics.has(cut.topicId)).toBe(true)
    for (const id of ["city", "hotel", "snow"] as const) {
      expect(places.has(id)).toBe(true)
      expect(cut[id].length).toBeGreaterThan(0)
    }
  }
  for (const level of inceptionLevels) expect(topics.has(level.topicId)).toBe(true)
  for (const event of world.timeline) {
    expect(isUnlocked(event.unlockedAt, elapsed)).toBe(false)
    for (const id of event.characterIds ?? []) expect(cast.has(id)).toBe(true)
    for (const id of event.placeIds ?? []) expect(places.has(id)).toBe(true)
  }
  for (const pair of world.relations) expect(cast.has(pair.from) && cast.has(pair.to)).toBe(true)
  for (const kind of ["character", "place"] as const) {
    for (const id of kind === "character" ? cast : places) {
      expect(resolveDiscussionTarget(world, elapsed, { kind, id })).toBeNull()
      const subject = resolveDiscussionTarget(world, full, { kind, id })!
      expect(subject.prompts.filter(s => world.confusionNodes.some(t => t.title === s)).length).toBeGreaterThanOrEqual(2)
    }
  }
  for (const q of inceptionQuiz) {
    expect(topics.has(q.topicId)).toBe(true)
    expect(new Set(q.options.map(o => o.id)).size).toBe(3)
    expect(q.options.every(o => o.feedback.trim().length > 0)).toBe(true)
    if (q.kind === "observation") expect(q.options.map(o => o.id)).toContain(q.correctId)
  }
  for (const node of world.confusionNodes) {
    const target = { kind: "scene" as const, id: node.id }
    expect(resolveDiscussionTarget(world, elapsed, target)).toBeNull()
    expect(resolveDiscussionTarget(world, full, target)?.facts).toBe(node.summary)
  }
})

it("uses the eight existing portraits and the five places plus the header", () => {
  const images = [...world.characters.flatMap(c => c.portrait ? [c.portrait.imageSrc] : []),
    ...world.places.map(p => p.imageSrc), ...world.confusionNodes.map(n => n.imageSrc)]
  expect(world.characters.filter(c => c.portrait)).toHaveLength(8)
  expect(new Set(images).size).toBe(14)
  for (const src of images) {
    expect(src).toMatch(/^\/(portraits|places)\/inception\//)
    expect(existsSync(join(process.cwd(), "content/media", src!))).toBe(true)
  }
})
