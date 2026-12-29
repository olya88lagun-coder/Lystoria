import { it, expect } from "vitest"
import { existsSync } from "node:fs"
import { guestFreeGrants } from "./guest-access"
import { buildWorldPayload } from "./world-payload"
import { getWork } from "./works"
import { companionPrompts } from "./work-prompts"
import { localAiReply } from "./ai/local"

const id = "harry-potter-book"
const chapter = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const read = (index: number) => buildWorldPayload(id, chapter(index), guestFreeGrants())

it("shows Quirrell as Harry sees him before school and changes back on rewind", () => {
  const portrait = (n: number) => read(n).world?.characters.find(c => c.id === "quirrell")?.portrait
  expect(portrait(4)).toBeUndefined()
  for (const n of [5, 6, 7, 17, 5]) {
    const path = portrait(n)?.imageSrc
    expect(path).toBe(`/portraits/harry-potter-book/quirrell${n < 7 ? "-pub" : ""}.webp`)
    expect(read(n).unlocked.characters.find(c => c.id === "quirrell")?.portrait?.imageSrc).toBe(path)
    expect(existsSync("content/media" + path)).toBe(true)
  }
})

it("keeps all 17 events and companion prompts within the current chapter", () => {
  for (let i = 1; i <= 17; i++) {
    const { unlocked, world, education } = read(i)
    expect(unlocked.timeline).toHaveLength(i)
    for (const item of unlocked.timeline) {
      for (const key of item.characterIds ?? []) expect(unlocked.characters.some(c => c.id === key)).toBe(true)
      for (const key of item.placeIds ?? []) expect(unlocked.places.some(p => p.id === key)).toBe(true)
    }
    for (const prompt of companionPrompts(getWork(id)!, chapter(i))) {
      expect(unlocked.confusionNodes.some(n => n.title === prompt)).toBe(true)
      expect(localAiReply("companion", prompt, { workTitle: getWork(id)!.title, bookmarkLabel: chapter(i).label, ...unlocked })).not.toMatch(/нет достаточно|нет подробного|Держу границу/)
    }
    if (i < 17) {
      expect(world?.understandingCheck).toBeUndefined()
      expect(education?.quiz).toBeNull()
    }
  }
  const { education, world } = read(17)
  expect(education?.quiz?.questions).toHaveLength(8)
  expect(world?.understandingCheck?.questions).toHaveLength(6)
  expect(world?.characters).toHaveLength(29)
  expect(world?.chapterIllustrations).toHaveLength(6)
  for (const word of education?.glossary ?? []) expect(word.source?.url).not.toMatch(/\/ps0\d\//)
})
