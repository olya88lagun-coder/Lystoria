import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { getWorld } from "./worlds"
import { buildWorldPayload } from "./world-payload"
import { guestFreeGrants } from "./guest-access"
import { canReadMediaPath } from "./media-access"
import { resolveDiscussionTarget } from "./discussion-target"
import { canOpenShawshankAnalysis, requiresShawshankFullView, shawshankCompletedBookmark } from "./shawshank-workspace"

const id = "shawshank-redemption"
const finished = shawshankCompletedBookmark()

it("requires explicit completion even when a timestamp reaches the credits", () => {
  for (const bookmark of [
    { kind: "timecode" as const, seconds: 142 * 60, label: "2:22:00" },
    { kind: "timecode" as const, seconds: 138 * 60, label: "Фильм просмотрен" },
  ]) {
    expect(canOpenShawshankAnalysis(bookmark)).toBe(false)
    const data = buildWorldPayload(id, bookmark, guestFreeGrants())
    expect(data.unlocked.characters).toEqual([])
    expect(data.unlocked.timeline).toEqual([])
    expect(data.unlocked.confusionNodes).toEqual([])
    expect(JSON.stringify(data.world)).not.toMatch(/Бакстон|Стивенс|andy.webp|Томми/)
  }
})

it("opens all scenes and illustrations for guests after watching", () => {
  expect(canOpenShawshankAnalysis(finished)).toBe(true)
  const data = buildWorldPayload(id, finished, guestFreeGrants())
  const world = getWorld(id)!
  expect(data.unlocked.characters).toHaveLength(6)
  expect(data.unlocked.places).toHaveLength(6)
  expect(data.unlocked.confusionNodes).toHaveLength(7)
  expect(data.unlocked.timeline).toHaveLength(14)
  const paths = [...world.characters.map(c => c.portrait!.imageSrc!), ...world.places.map(p => p.imageSrc!)]
  expect(new Set(paths).size).toBe(12)
  for (const path of paths) {
    const parts = path.slice(1).split("/")
    expect(canReadMediaPath(parts, guestFreeGrants()).ok).toBe(true)
    expect(requiresShawshankFullView(parts)).toBe(!path.endsWith("/header.webp"))
    expect(readFileSync("content/media" + path).toString("ascii", 8, 12)).toBe("WEBP")
  }
  for (const person of world.characters) {
    expect(resolveDiscussionTarget(world, finished, { kind: "character", id: person.id })?.prompts.length).toBeGreaterThan(0)
  }
  for (const place of world.places) {
    expect(resolveDiscussionTarget(world, finished, { kind: "place", id: place.id })?.prompts.length).toBeGreaterThan(0)
  }
  for (const e of world.timeline) {
    for (const key of e.characterIds ?? []) expect(world.characters.some(c => c.id === key)).toBe(true)
    for (const key of e.placeIds ?? []) expect(world.places.some(p => p.id === key)).toBe(true)
  }
  const questions = world.understandingCheck!.questions
  expect(questions).toHaveLength(6)
  expect(questions.filter(q => q.kind === "reflection")).toHaveLength(2)
  for (const q of questions) {
    expect(world.confusionNodes.some(node => node.id === q.topicId)).toBe(true)
    if (q.kind === "reflection") expect(q).not.toHaveProperty("correctId")
    else expect(q.options.map(o => o.id)).toContain(q.correctId)
  }
})
