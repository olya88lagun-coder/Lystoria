import { expect, it } from "vitest"
import { buildWorldPayload } from "./world-payload"

const id = "master-and-margarita"
const at = (index: number, owned = true) => buildWorldPayload(id, {
  kind: "chapter", index, label: index === 33 ? "Эпилог" : `Глава ${index}`,
}, owned ? { [id]: { access: "owned", source: "test" } } : {})

it("unlocks one complete illustrated reading per chapter, with no inaccessible cross-links", () => {
  for (let index = 1; index <= 33; index++) {
    const data = at(index)
    const leaf = data.leaves?.at(-1)
    expect(data.leaves, `chapter ${index}`).toHaveLength(index)
    expect(leaf?.chapter).toBe(index)
    expect(leaf?.pathQuestion).toBe(data.reflection?.question)
    expect(leaf?.thread).toBeLessThan(index)
    expect(leaf?.thread).toBeGreaterThanOrEqual(index === 1 ? 0 : 1)
    expect(leaf?.readings).toHaveLength(2)
    expect(leaf?.readings[0].argument).not.toBe(leaf?.readings[1].argument)
    expect(data.unlocked.places.some(p => p.id === leaf?.placeId && p.imageSrc)).toBe(true)
    expect(data.unlocked.characters.some(c => c.id === leaf?.person && c.portrait?.imageSrc), `chapter ${index}: ${leaf?.person}`).toBe(true)
    expect(data.education?.compositionStudio.prompts[0].schoolQuestion).toBe(leaf?.question)
    expect(data.unlocked.confusionNodes.some(n => n.unlockedAt.kind === "chapter" &&
      n.unlockedAt.index === index && n.title === data.companionPrompts[0]), `fox at ${index}`).toBe(true)
    expect(data.confusionPrompts[0]).toBe(data.companionPrompts[0])
  }
  const leaves = at(33).leaves!
  for (const field of ["title", "question", "task", "echo", "eraTitle", "interpretation"] as const) {
    expect(new Set(leaves.map(leaf => leaf[field])).size, field).toBe(33)
  }
})

it("starts at the theatre for chapter 12, never sends its contents on rewind or without access", () => {
  const theatre = at(12)
  expect(theatre.leaves?.at(-1)).toMatchObject({ person: "woland", placeId: "variety-theatre" })
  expect(theatre.companionPrompts[0]).toMatch(/варьете/i)
  expect(at(12, false).leaves).toBeUndefined()
  expect(at(0).leaves).toEqual([])
  const earlier = JSON.stringify(at(11))
  for (const leaf of at(33).leaves!.slice(11)) {
    for (const text of [leaf.observation, leaf.interpretation, leaf.question, leaf.pathQuestion, leaf.era, leaf.echo, leaf.task]) {
      expect(earlier.includes(text)).toBe(false)
    }
  }
})
