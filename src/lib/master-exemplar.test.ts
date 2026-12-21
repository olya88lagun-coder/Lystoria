import { expect, it } from "vitest"
import { buildWorldPayload } from "./world-payload"
import { companionPrompts } from "./work-prompts"
import { getWork } from "./works"
import { getUnlockedWorld, getWorld } from "./worlds"
import { localAiReply } from "./ai/local"

const id = "master-and-margarita"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const grants = { [id]: { access: "owned" as const, source: "test" } }

it("only serves the reflection at the reader's exact position in this edition", () => {
  const at = (index: number) => buildWorldPayload(id, ch(index), grants).reflection
  expect(buildWorldPayload(id, ch(12), {}).reflection).toBeUndefined()
  const other = "eugene-onegin"
  expect(buildWorldPayload(other, ch(1), { [other]: grants[id] }).reflection).toBeUndefined()
  expect(at(0)).toBeUndefined()
  expect(at(12)?.question).toBe("Кто на самом деле на сцене?")
  expect(at(11)?.question).not.toEqual(at(12)?.question)
  expect(JSON.stringify(at(11))).not.toMatch(/конферансье|Варьете/)
  expect(at(33)?.question).toContain("сне")
  expect(at(32)?.question).not.toEqual(at(33)?.question)
  expect(at(34)).toBeUndefined()
})

it("pairs every reading stop with a distinct question, two readings and already open artwork", () => {
  const questions = new Set<string>()
  for (let chapter = 1; chapter <= 33; chapter++) {
    const { reflection, unlocked } = buildWorldPayload(id, ch(chapter), grants)
    expect(reflection?.chapter).toBe(chapter)
    expect(unlocked.places.find(p => p.id === reflection?.placeId)?.imageSrc, `Chapter ${chapter}`).toBeTruthy()
    expect(new Set(reflection!.choices.map(c => c.label)).size).toBe(2)
    expect(new Set(reflection!.choices.map(c => c.response)).size).toBe(2)
    questions.add(reflection!.question)
  }
  expect(questions.size).toBe(33)
})

it("keeps merged editorial topics unique by id and question", () => {
  const topics = getWorld(id)!.confusionNodes
  expect(new Set(topics.map(topic => topic.id)).size).toBe(topics.length)
  expect(new Set(topics.map(topic => topic.title)).size).toBe(topics.length)
})

it("does not send future chapter revelations, hints or final explanations to the first-chapter client", () => {
  const payload = buildWorldPayload(id, ch(1), grants)
  expect(payload.chapterGuides.find(g => g.index === 24)).toMatchObject({ label: "Глава 24", hint: "" })
  expect(JSON.stringify(payload)).not.toMatch(/Извлечение|Прощание и вечный приют|Фрида|заслужил покой/)
})

it("provides grounded suggested discussions across the whole novel, including late chapters", () => {
  for (const index of [1, 2, 3, 6, 7, 9, 12, 13, 16, 19, 21, 23, 24, 26, 29, 32]) {
    const world = getUnlockedWorld(id, ch(index))
    const prompts = companionPrompts(getWork(id)!, ch(index))
    expect(prompts.length).toBeGreaterThan(0)
    for (const prompt of prompts) {
      const reply = localAiReply("companion", prompt, {
        workTitle: "Мастер и Маргарита", bookmarkLabel: `Глава ${index}`,
        characters: world.characters, places: world.places,
        chapterGuides: world.chapterGuides, confusionNodes: world.confusionNodes,
      })
      expect(reply, `${index}: ${prompt}`).not.toMatch(/нет достаточно|нет подробного|Держу границу/)
    }
  }
  expect(companionPrompts(getWork(id)!, ch(32))).not.toEqual(companionPrompts(getWork(id)!, ch(19)))
})

it("removes late topics when the bookmark moves back and unlocks them at the exact chapter", () => {
  const world = getWorld(id)!
  for (const node of world.confusionNodes) {
    if (node.unlockedAt.kind !== "chapter") continue
    const index = node.unlockedAt.index
    expect(getUnlockedWorld(id, ch(index - 1)).confusionNodes.map(n => n.id)).not.toContain(node.id)
    expect(getUnlockedWorld(id, ch(index)).confusionNodes.map(n => n.id)).toContain(node.id)
  }
})
