import { expect, it } from "vitest"
import { buildWorldPayload } from "./world-payload"
import { getWork } from "./works"
import { getWorld, getUnlockedWorld } from "./worlds"
import { companionPrompts } from "./work-prompts"
import { resolveDiscussionTarget } from "./discussion-target"
import { getPlaceContext } from "./atlas"
import { localAiReply } from "./ai/local"
import { noteHref } from "./notes"

const id = "little-prince"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const payload = (index: number) => buildWorldPayload(id, ch(index), { [id]: { access: "owned", source: "test" } })

it("keeps early identities, pictures and interpretations inside the completed chapter", () => {
  expect(JSON.stringify(payload(0))).not.toMatch(/приручить|rose.jpg|fox.jpg/)
  expect(JSON.stringify(payload(2))).not.toContain("Б-612")
  expect(payload(4).world?.places.find(p => p.id === "b612")?.imageSrc).toBeUndefined()
  expect(JSON.stringify(payload(8))).not.toMatch(/любит и уходит|История розы и уход/)
  expect(payload(8).world?.places.find(p => p.id === "b612")?.imageSrc).toBeUndefined()
  expect(payload(9).world?.places.find(p => p.id === "b612")?.imageSrc).toContain("b612.jpg")
  expect(payload(13).world?.confusionNodes.find(n => n.id === "which-adult-worst")?.summary).not.toMatch(/географ/i)
  expect(payload(17).world?.confusionNodes.find(n => n.id === "what-snake-offers")?.summary).not.toMatch(/тело|тяжёл/)
  expect(payload(24).world?.confusionNodes.map(n => n.id)).not.toContain("what-well-means")
  expect(payload(25).world?.confusionNodes.map(n => n.id)).toContain("what-well-means")
  expect(payload(2).chapterGuides.find(g => g.index === 21)).toEqual({ index: 21, label: "Глава 21", hint: "" })
})

it("supplies grounded discussion topics for every chapter and removes them on rewind", () => {
  const world = getWorld(id)!
  for (let index = 1; index <= 27; index++) {
    const unlocked = getUnlockedWorld(id, ch(index))
    expect(unlocked.confusionNodes.some(n => n.unlockedAt.kind === "chapter" && n.unlockedAt.index === index), `chapter ${index}`).toBe(true)
    for (const prompt of companionPrompts(getWork(id)!, ch(index))) {
      const reply = localAiReply("companion", prompt, { workTitle: "Маленький принц", bookmarkLabel: `Глава ${index}`, ...unlocked })
      expect(reply, `${index}: ${prompt}`).not.toMatch(/нет достаточно|нет подробного|Держу границу/)
    }
  }
  for (const node of world.confusionNodes) {
    if (node.unlockedAt.kind !== "chapter") continue
    expect(payload(node.unlockedAt.index - 1).world?.confusionNodes.map(n => n.id)).not.toContain(node.id)
    expect(payload(node.unlockedAt.index).world?.confusionNodes.map(n => n.id)).toContain(node.id)
  }
})

it("links places to known people and opens contextual conversations until rewind", () => {
  const early = payload(2).world!
  expect(getPlaceContext(early, "desert", ch(2)).characters.map(c => c.id)).toEqual(expect.arrayContaining(["pilot", "prince"]))
  expect(resolveDiscussionTarget(early, ch(2), { kind: "place", id: "desert" })?.facts).toContain("встречает")
  const fox = resolveDiscussionTarget(payload(21).world, ch(21), { kind: "character", id: "fox" })!
  expect(fox.prompts).toContain("Что значит «приручить»?")
  expect(resolveDiscussionTarget(payload(20).world, ch(20), { kind: "character", id: "fox" })).toBeNull()
  expect(resolveDiscussionTarget(payload(23).world, ch(23), { kind: "place", id: "well" })).toBeNull()
  expect(noteHref({ id: "prince-note", workId: id, bookmark: ch(2), text: "Мысль", createdAt: "2026-12-04" })).toBe("/work/little-prince?tab=records#note-prince-note")
})
