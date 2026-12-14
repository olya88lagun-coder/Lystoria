import { expect, it } from "vitest"
import { crimeChapterLabel, crimeChapters } from "./crime-chapters"
import { buildWorldPayload } from "./world-payload"
import { getWorld, getUnlockedWorld } from "./worlds"
import { companionPrompts } from "./work-prompts"
import { getWork } from "./works"
import { localAiReply } from "./ai/local"
import { normalizeBookmarkForWork } from "./progress-server"
import { resolveDiscussionTarget } from "./discussion-target"
import { guestFreeGrants, isGuestFreeWorld } from "./guest-access"

const id = "crime-and-punishment"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: crimeChapterLabel(index) })
const payload = (index: number) => buildWorldPayload(id, ch(index), guestFreeGrants())

it("maps all six parts and the epilogue to stable numeric bookmarks", () => {
  expect(crimeChapters).toHaveLength(41)
  expect(crimeChapterLabel(7)).toBe("Часть I · глава 7")
  expect(crimeChapterLabel(8)).toBe("Часть II · глава 1")
  expect(crimeChapterLabel(39)).toBe("Часть VI · глава 8")
  expect(crimeChapterLabel(41)).toBe("Эпилог · глава 2")
  expect(normalizeBookmarkForWork(id, ch(42))).toBeNull()
  expect(normalizeBookmarkForWork(id, { ...ch(24), label: "Глава 24" })?.label).toBe("Часть IV · глава 4")
  expect(isGuestFreeWorld(id)).toBe(true)
})

it("removes future identities, pictures, relations and readings on rewind", () => {
  expect(payload(0).depth).toBe(true)
  expect(JSON.stringify(payload(0))).not.toMatch(/sonya.webp|porfiry.webp|Признание|Лазар/)
  expect(payload(40).world?.understandingCheck).toBeUndefined()
  expect(payload(41).world?.understandingCheck?.questions).toHaveLength(6)
  expect(payload(18).world?.understandingCheck).toBeUndefined()
  expect(payload(1).unlocked.characters.map(c => c.id)).toEqual(["raskolnikov", "alyona"])
  expect(JSON.stringify(payload(7))).not.toMatch(/стать[яию]/)
  expect(JSON.stringify(payload(18))).not.toMatch(/porfiry.webp|Теория.*право/)
  expect(payload(19).unlocked.characters.map(c => c.id)).toContain("porfiry")
  expect(payload(23).unlocked.places.map(p => p.id)).not.toContain("sonya-room")
  expect(payload(24).unlocked.places.map(p => p.id)).toContain("sonya-room")
  for (const node of getWorld(id)!.confusionNodes) {
    if (node.unlockedAt.kind !== "chapter") continue
    expect(payload(node.unlockedAt.index - 1).unlocked.confusionNodes.map(n => n.id)).not.toContain(node.id)
    expect(payload(node.unlockedAt.index).unlocked.confusionNodes.map(n => n.id)).toContain(node.id)
  }
  expect(resolveDiscussionTarget(payload(18).world, ch(18), { kind: "character", id: "porfiry" })).toBeNull()
  expect(resolveDiscussionTarget(payload(24).world, ch(24), { kind: "place", id: "sonya-room" })?.facts).toBeTruthy()
  expect(resolveDiscussionTarget(payload(24).world, ch(24), { kind: "character", id: "sonya" })?.prompts).toContain("Зачем Соня читает о Лазаре?")
  expect(resolveDiscussionTarget(payload(14).world, ch(14), { kind: "character", id: "sonya" })?.prompts).not.toContain("Зачем Соня читает о Лазаре?")
})

it("keeps the quiz factual checks separate from ungraded readings", () => {
  const questions = payload(41).world!.understandingCheck!.questions
  expect(questions.filter(q => q.kind === "observation")).toHaveLength(4)
  expect(questions.filter(q => q.kind === "reflection")).toHaveLength(2)
  for (const question of questions) {
    if (question.kind === "reflection") expect(question.correctId).toBeUndefined()
    else expect(question.options.some(o => o.id === question.correctId)).toBe(true)
    expect(payload(41).unlocked.confusionNodes.some(n => n.id === question.topicId)).toBe(true)
  }
})

it("illustrates the full cast and opens tavern and office places by the finale", () => {
  const finale = payload(41)
  expect(finale.unlocked.characters).toHaveLength(15)
  for (const character of finale.unlocked.characters) {
    expect(character.portrait?.imageSrc, character.id).toMatch(/\/portraits\/crime-and-punishment\/.+\.webp$/)
  }
  expect(finale.unlocked.places.map(place => place.id)).toEqual(
    expect.arrayContaining(["garret", "staircase", "tavern", "sennaya", "bridge", "sonya-room", "office"])
  )
  expect(payload(1).unlocked.places.map(place => place.id)).not.toContain("tavern")
  expect(payload(2).unlocked.places.map(place => place.id)).toContain("tavern")
  expect(payload(38).unlocked.places.map(place => place.id)).not.toContain("office")
  expect(payload(39).unlocked.places.map(place => place.id)).toContain("office")
})

it("keeps all suggested discussions grounded in available prepared material", () => {
  for (let index = 1; index <= 41; index++) {
    const unlocked = getUnlockedWorld(id, ch(index))
    for (const prompt of companionPrompts(getWork(id)!, ch(index))) {
      const reply = localAiReply("companion", prompt, { workTitle: "Преступление и наказание", bookmarkLabel: crimeChapterLabel(index), ...unlocked })
      expect(reply, `${index}: ${prompt}`).not.toMatch(/нет достаточно|нет подробного|Держу границу/)
    }
  }
})
