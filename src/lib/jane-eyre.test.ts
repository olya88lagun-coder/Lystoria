import { expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { janeEyreChapters, janeEyreChapterLabel } from "./jane-eyre-chapters"
import { buildWorldPayload } from "./world-payload"
import { getWorld } from "./worlds"
import { normalizeBookmarkForWork } from "./progress-server"
import { guestFreeGrants } from "./guest-access"
import { resolveDiscussionTarget } from "./discussion-target"
import { companionPrompts } from "./work-prompts"
import { localAiReply } from "./ai/local"
import { getWork } from "./works"

const id = "jane-eyre"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: janeEyreChapterLabel(index) })
const payload = (index: number) => buildWorldPayload(id, ch(index), guestFreeGrants())

it("keeps thirty-eight chapter labels and rejects chapters beyond the book", () => {
  expect(janeEyreChapters).toHaveLength(38)
  expect(janeEyreChapterLabel(1)).toBe("Глава 1")
  expect(janeEyreChapterLabel(38)).toBe("Глава 38")
  expect(normalizeBookmarkForWork(id, { ...ch(12), label: "Глава 12" })?.label).toBe("Глава 12")
  expect(normalizeBookmarkForWork(id, ch(39))).toBeNull()
})

it("keeps late reveals and Ferndean closed until their chapters", () => {
  expect(payload(0).depth).toBe(true)
  const early = JSON.stringify(payload(11))
  expect(early).not.toMatch(/Берта Мейсон|bertha\.webp|Ферндин|ferndean\.webp|Сент-Джон Риверс|st-john\.webp/i)
  expect(payload(12).unlocked.characters.map((c) => c.name)).toContain("Эдвард Рочестер")
  expect(payload(17).unlocked.characters.map((c) => c.name)).toContain("Бланш Ингрэм")
  expect(JSON.stringify(payload(25))).not.toMatch(/Берта Мейсон|bertha\.webp/i)
  expect(payload(26).unlocked.characters.map((c) => c.name)).toContain("Берта Мейсон")
  expect(payload(28).unlocked.places.map((p) => p.id)).toContain("p-moor-house")
  expect(payload(36).unlocked.places.map((p) => p.id)).not.toContain("p-ferndean")
  expect(payload(37).unlocked.places.map((p) => p.id)).toContain("p-ferndean")
  expect(payload(37).world?.understandingCheck).toBeUndefined()
  expect(payload(38).world?.understandingCheck?.questions).toHaveLength(6)
})

it("opens every prepared topic at its reading boundary", () => {
  for (const node of getWorld(id)!.confusionNodes) {
    if (node.unlockedAt.kind !== "chapter") throw new Error("Book boundary expected")
    expect(payload(node.unlockedAt.index - 1).unlocked.confusionNodes.map((n) => n.id)).not.toContain(node.id)
    expect(payload(node.unlockedAt.index).unlocked.confusionNodes.map((n) => n.id)).toContain(node.id)
  }
  expect(resolveDiscussionTarget(payload(25).world, ch(25), { kind: "character", id: "c-bertha" })).toBeNull()
  expect(resolveDiscussionTarget(payload(26).world, ch(26), { kind: "character", id: "c-bertha" })?.label).toBe("Берта Мейсон")
})

it("uses four observations and two ungraded readings with valid topics", () => {
  const questions = payload(38).world!.understandingCheck!.questions
  expect(questions.filter((q) => q.kind === "observation")).toHaveLength(4)
  expect(questions.filter((q) => q.kind === "reflection")).toHaveLength(2)
  for (const q of questions) {
    expect(payload(38).unlocked.confusionNodes.some((n) => n.id === q.topicId)).toBe(true)
    if (q.kind === "reflection") expect(q.correctId).toBeUndefined()
    else expect(q.options.some((o) => o.id === q.correctId)).toBe(true)
  }
})

it("grounds companion prompts in unlocked material", () => {
  for (const index of [2, 6, 11, 12, 17, 26, 28, 38]) {
    const unlocked = payload(index).unlocked
    for (const prompt of companionPrompts(getWork(id)!, ch(index))) {
      const reply = localAiReply("companion", prompt, {
        workTitle: "Джейн Эйр",
        bookmarkLabel: janeEyreChapterLabel(index),
        ...unlocked,
      })
      expect(reply, `${index}: ${prompt}`).not.toMatch(/нет достаточно|нет подробного|Держу границу/)
    }
  }
})

it("ships the approved images including three parity portraits and preserves cover outside the world set", () => {
  const manifest = JSON.parse(readFileSync("docs/art/2026-12-07-jane-eyre-art-manifest.json", "utf8"))
  expect(manifest.assets).toHaveLength(18)
  for (const a of manifest.assets) {
    expect(createHash("sha256").update(readFileSync(a.output)).digest("hex")).toBe(a.sha256)
  }
  const world = getWorld(id)!
  const paths = new Set(
    [world.atmosphere!.imageSrc, ...world.characters.map((c) => c.portrait?.imageSrc), ...world.places.map((p) => p.imageSrc)].filter(Boolean)
  )
  expect(paths.size).toBe(18)
  expect([...paths].every((p) => manifest.assets.some((a: { output: string }) => a.output === `content/media${p}`))).toBe(true)
  expect(getWork(id)?.coverSrc).toBe("/brand/covers/jane-eyre.webp")
})

it("illustrates the full cast and opens mixed education practice at the finale", () => {
  const finale = payload(38)
  expect(finale.unlocked.characters).toHaveLength(11)
  for (const character of finale.unlocked.characters) {
    expect(character.portrait?.imageSrc, character.id).toMatch(/\/portraits\/jane-eyre\/.+\.webp$/)
  }
  expect(finale.education?.quiz?.questions).toHaveLength(8)
  expect(finale.education?.activities.length).toBeGreaterThan(0)
  expect(finale.education?.glossary.length).toBeGreaterThan(0)
  expect(payload(1).education?.quiz).toBeNull()
})
