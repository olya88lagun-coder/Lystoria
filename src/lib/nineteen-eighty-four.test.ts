import { expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { orwellChapters, orwellChapterLabel } from "./orwell-chapters"
import { buildWorldPayload } from "./world-payload"
import { getWorld } from "./worlds"
import { normalizeBookmarkForWork } from "./progress-server"
import { guestFreeGrants } from "./guest-access"
import { resolveDiscussionTarget } from "./discussion-target"
import { companionPrompts } from "./work-prompts"
import { localAiReply } from "./ai/local"
import { getWork } from "./works"

const id = "nineteen-eighty-four"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: orwellChapterLabel(index) })
const payload = (index: number) => buildWorldPayload(id, ch(index), guestFreeGrants())

it("preserves flat indices across three parts and keeps the appendix separate", () => {
  expect(orwellChapters).toHaveLength(25)
  expect(orwellChapterLabel(8)).toBe("Часть I · глава 8")
  expect(orwellChapterLabel(9)).toBe("Часть II · глава 1")
  expect(orwellChapterLabel(19)).toBe("Часть III · глава 1")
  expect(orwellChapterLabel(24)).toBe("Часть III · глава 6")
  expect(orwellChapterLabel(25)).toBe("Приложение · О новоязе")
  expect(normalizeBookmarkForWork(id, { ...ch(9), label: "Глава 9" })?.label).toBe(orwellChapterLabel(9))
  expect(normalizeBookmarkForWork(id, ch(26))).toBeNull()
})

it("does not send future names, pictures, interpretations or quiz on early reading and rewind", () => {
  expect(payload(0).depth).toBe(true)
  expect(payload(0).unlocked.characters).toHaveLength(0)
  const openingCards = payload(0).world?.chapterIllustrations ?? []
  expect(openingCards.map(card => card.index)).toEqual([1, 10, 25])
  expect(openingCards.map(card => card.alt)).toEqual([
    "Тусклая комната с окном и небольшим столом",
    "Двое встречаются в зелёной долине среди деревьев",
    "Словарь и корректурные листы на письменном столе",
  ])
  for (const path of [
    "content/media/places/nineteen-eighty-four/scenes/chapter-10-golden-country.png",
    "content/media/places/nineteen-eighty-four/scenes/appendix-newspeak.png",
  ]) expect(readFileSync(path).byteLength).toBeGreaterThan(0)
  expect(JSON.stringify(openingCards)).not.toMatch(/Джулия|О'Брайен|Министерство любви/i)
  expect(JSON.stringify(payload(1))).not.toMatch(/Джули|Чаррингтон|Сайм|julia.webp|charrington.webp|miniluv.webp|скрытый телэкран|комнат[ауы] 101/i)
  expect(JSON.stringify(payload(9))).not.toMatch(/Джули|julia.webp/)
  expect(payload(10).unlocked.characters.map(c => c.name)).toContain("Джулия")
  expect(JSON.stringify(payload(17))).not.toMatch(/сотрудник полиции|скрытый телэкран|miniluv.webp|комнат[ауы] 101/i)
  expect(payload(18).unlocked.confusionNodes.map(n => n.id)).toContain("hidden-screen")
  expect(payload(18).unlocked.places.map(p => p.id)).not.toContain("p06")
  expect(payload(19).unlocked.places.map(p => p.id)).toContain("p06")
  expect(payload(23).world?.understandingCheck).toBeUndefined()
  expect(payload(24).world?.understandingCheck?.questions).toHaveLength(6)
  expect(payload(1).world?.understandingCheck).toBeUndefined()
  expect(resolveDiscussionTarget(payload(9).world, ch(9), { kind: "character", id: "c02" })).toBeNull()
})

it("opens every prepared topic at its actual reading boundary", () => {
  for (const node of getWorld(id)!.confusionNodes) {
    if (node.unlockedAt.kind !== "chapter") throw new Error("Book boundary expected")
    expect(payload(node.unlockedAt.index - 1).unlocked.confusionNodes.map(n => n.id)).not.toContain(node.id)
    expect(payload(node.unlockedAt.index).unlocked.confusionNodes.map(n => n.id)).toContain(node.id)
  }
  const early = resolveDiscussionTarget(payload(8).world, ch(8), { kind: "character", id: "c04" })
  expect(early?.prompts).not.toContain("Почему комната не стала частным пространством?")
  expect(resolveDiscussionTarget(payload(18).world, ch(18), { kind: "place", id: "p04" })?.prompts).toContain("Почему комната не стала частным пространством?")
})

it("uses four observations and two ungraded readings, with valid prepared topics", () => {
  const questions = payload(24).world!.understandingCheck!.questions
  expect(questions.filter(q => q.kind === "observation")).toHaveLength(4)
  expect(questions.filter(q => q.kind === "reflection")).toHaveLength(2)
  for (const q of questions) {
    expect(payload(24).unlocked.confusionNodes.some(n => n.id === q.topicId)).toBe(true)
    if (q.kind === "reflection") expect(q.correctId).toBeUndefined()
    else expect(q.options.some(o => o.id === q.correctId)).toBe(true)
  }
})

it("grounds suggested discussions in the material available at that chapter", () => {
  for (let index = 1; index <= 25; index++) {
    const unlocked = payload(index).unlocked
    for (const prompt of companionPrompts(getWork(id)!, ch(index))) {
      const reply = localAiReply("companion", prompt, { workTitle: "1984", bookmarkLabel: orwellChapterLabel(index), ...unlocked })
      expect(reply, `${index}: ${prompt}`).not.toMatch(/нет достаточно|нет подробного|Держу границу/)
    }
  }
})

it("ships the approved images including five parity portraits and the corrected desk alcove", () => {
  const manifest = JSON.parse(readFileSync("docs/art/2026-12-07-1984-art-manifest.json", "utf8"))
  expect(manifest.assets).toHaveLength(19)
  expect(manifest.assets.find((a: { id: string }) => a.id === "victory-flat").source).toBe("1984-09-victory-flat-approved.png")
  for (const a of manifest.assets) {
    expect(createHash("sha256").update(readFileSync(a.output)).digest("hex")).toBe(a.sha256)
  }
  const world = getWorld(id)!
  const paths = new Set([world.atmosphere!.imageSrc, ...world.characters.map(c => c.portrait?.imageSrc), ...world.places.map(p => p.imageSrc)].filter(Boolean))
  expect(paths.size).toBe(19)
  expect([...paths].every(p => manifest.assets.some((a: { output: string }) => a.output === `content/media${p}`))).toBe(true)
})

it("illustrates the full cast and opens mixed education practice at the finale", () => {
  const world = getWorld(id)!
  for (const character of world.characters) {
    expect(character.portrait?.imageSrc, character.id).toMatch(/\/portraits\/nineteen-eighty-four\/.+\.webp$/)
  }
  expect(JSON.stringify(payload(10))).not.toContain("двадцать шесть лет")
  expect(payload(11).unlocked.timeline.at(-1)?.label).toContain("двадцать шесть лет")
  expect(payload(14).unlocked.timeline.at(-1)?.label).toContain("десятое издание")
  expect(payload(24).education?.quiz).toBeNull()
  expect(payload(24).unlocked.timeline).toHaveLength(24)
  const finale = payload(25)
  expect(finale.unlocked.timeline.at(-1)?.characterIds).toEqual([])
  expect(new Set(finale.education?.quiz?.questions.map(q => q.correctIndex)).size).toBe(3)
  expect(finale.education?.quiz?.questions).toHaveLength(8)
  expect(finale.education?.activities.length).toBeGreaterThan(0)
  expect(finale.education?.glossary.length).toBeGreaterThan(0)
  expect(payload(1).education?.quiz).toBeNull()
})

it("ships a decodable illustrated literary map for the school atlas", () => {
  const mapPath = "content/media/places/nineteen-eighty-four/map-atlas.webp"
  const bytes = readFileSync(mapPath)
  expect(bytes.subarray(0, 4).toString("ascii")).toBe("RIFF")
  expect(bytes.subarray(8, 12).toString("ascii")).toBe("WEBP")
  const visual = JSON.parse(readFileSync("docs/art/2026-12-13-1984-visual-manifest.json", "utf8"))
  const entry = visual.assets.find((a: { file: string }) => a.file === "map-atlas.webp")
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(entry.sha256)
  expect(bytes.byteLength).toBe(entry.bytes)
})
