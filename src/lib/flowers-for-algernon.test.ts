import { expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { flowersForAlgernonChapters, flowersForAlgernonChapterLabel } from "./flowers-for-algernon-chapters"
import { buildWorldPayload } from "./world-payload"
import { getWorld } from "./worlds"
import { normalizeBookmarkForWork } from "./progress-server"
import { guestFreeGrants } from "./guest-access"
import { resolveDiscussionTarget } from "./discussion-target"
import { companionPrompts } from "./work-prompts"
import { localAiReply } from "./ai/local"
import { getWork } from "./works"

const id = "flowers-for-algernon"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: flowersForAlgernonChapterLabel(index) })
const payload = (index: number) => buildWorldPayload(id, ch(index), guestFreeGrants())

it("keeps seventeen progress-report labels and rejects reports beyond the book", () => {
  expect(flowersForAlgernonChapters).toHaveLength(17)
  expect(flowersForAlgernonChapterLabel(1)).toBe("Отчёт 1")
  expect(flowersForAlgernonChapterLabel(17)).toBe("Отчёт 17")
  expect(normalizeBookmarkForWork(id, { ...ch(5), label: "Отчёт 5" })?.label).toBe("Отчёт 5")
  expect(normalizeBookmarkForWork(id, ch(18))).toBeNull()
})

it("keeps Fay and family closed until their report boundaries", () => {
  expect(payload(0).depth).toBe(true)
  const early = JSON.stringify(payload(2))
  expect(early).not.toMatch(/Фэй Лиллман|fay\.webp|Роза Гордон|rose\.webp|Мэтт Гордон|matt\.webp|Норма|norma\.webp|park\.webp/i)
  expect(payload(1).unlocked.characters.map((c) => c.name)).toContain("Чарли Гордон")
  expect(payload(2).unlocked.characters.map((c) => c.name)).toEqual(
    expect.arrayContaining(["Алиса Кинниан", "Профессор Немур", "Доктор Штраус", "Берт", "Мистер Доннер"]),
  )
  expect(payload(13).unlocked.characters.map((c) => c.name)).not.toContain("Фэй Лиллман")
  expect(payload(14).unlocked.characters.map((c) => c.name)).toContain("Фэй Лиллман")
  expect(payload(15).unlocked.characters.map((c) => c.name)).not.toContain("Роза Гордон")
  expect(payload(16).unlocked.places.map((p) => p.id)).not.toContain("p-park")
  expect(payload(17).unlocked.characters.map((c) => c.name)).toEqual(
    expect.arrayContaining(["Роза Гордон", "Мэтт Гордон", "Норма Гордон"]),
  )
  expect(payload(17).unlocked.places.map((p) => p.id)).toContain("p-park")
  expect(payload(16).world?.understandingCheck).toBeUndefined()
  expect(payload(17).world?.understandingCheck?.questions).toHaveLength(6)
})

it("opens every prepared topic at its reading boundary", () => {
  for (const node of getWorld(id)!.confusionNodes) {
    if (node.unlockedAt.kind !== "chapter") throw new Error("Book boundary expected")
    expect(payload(node.unlockedAt.index - 1).unlocked.confusionNodes.map((n) => n.id)).not.toContain(node.id)
    expect(payload(node.unlockedAt.index).unlocked.confusionNodes.map((n) => n.id)).toContain(node.id)
  }
  expect(resolveDiscussionTarget(payload(13).world, ch(13), { kind: "character", id: "c-fay" })).toBeNull()
  expect(resolveDiscussionTarget(payload(14).world, ch(14), { kind: "character", id: "c-fay" })?.label).toBe("Фэй Лиллман")
})

it("uses four observations and two ungraded readings with valid topics", () => {
  const questions = payload(17).world!.understandingCheck!.questions
  expect(questions.filter((q) => q.kind === "observation")).toHaveLength(4)
  expect(questions.filter((q) => q.kind === "reflection")).toHaveLength(2)
  for (const q of questions) {
    expect(payload(17).unlocked.confusionNodes.some((n) => n.id === q.topicId)).toBe(true)
    if (q.kind === "reflection") expect(q.correctId).toBeUndefined()
    else expect(q.options.some((o) => o.id === q.correctId)).toBe(true)
  }
})

it("grounds companion prompts in unlocked material", () => {
  for (const index of [1, 2, 3, 11, 12, 17]) {
    const unlocked = payload(index).unlocked
    for (const prompt of companionPrompts(getWork(id)!, ch(index))) {
      const reply = localAiReply("companion", prompt, {
        workTitle: "Цветы для Элджернона",
        bookmarkLabel: flowersForAlgernonChapterLabel(index),
        ...unlocked,
      })
      expect(reply, `${index}: ${prompt}`).not.toMatch(/нет достаточно|нет подробного|Держу границу/)
    }
  }
})

it("ships the updated twenty-one images and preserves cover outside the world set", () => {
  const manifest = JSON.parse(readFileSync("docs/art/2026-12-08-flowers-for-algernon-art-manifest.json", "utf8"))
  expect(manifest.assets).toHaveLength(21)
  expect(manifest.coverUntouched).toBe("content/media/brand/covers/flowers-for-algernon.webp")
  for (const a of manifest.assets) {
    expect(createHash("sha256").update(readFileSync(a.output)).digest("hex")).toBe(a.sha256)
  }
  const world = getWorld(id)!
  const paths = new Set(
    [world.atmosphere!.imageSrc, ...world.characters.map((c) => c.portrait?.imageSrc), ...world.places.map((p) => p.imageSrc)].filter(Boolean),
  )
  expect(paths.size).toBe(21)
  expect([...paths].every((p) => manifest.assets.some((a: { output: string }) => a.output === `content/media${p}`))).toBe(true)
  expect(getWork(id)?.coverSrc).toBe("/brand/covers/flowers-for-algernon.webp")
  expect(getWork(id)?.headerSrc).toBe("/places/flowers-for-algernon/header.webp")
})

it("illustrates the full cast, aligns place pins to the literary map, and opens mixed education at the finale", () => {
  const world = getWorld(id)!
  for (const character of world.characters) {
    expect(character.portrait?.imageSrc, character.id).toMatch(/\/portraits\/flowers-for-algernon\/.+\.webp$/)
  }
  const byId = Object.fromEntries(world.places.map((place) => [place.id, place.map]))
  expect(byId["p-room"]).toEqual({ x: 31, y: 21 })
  expect(byId["p-bakery"]).toEqual({ x: 52, y: 20 })
  expect(byId["p-classroom"]).toEqual({ x: 77, y: 25 })
  expect(byId["p-laboratory"]).toEqual({ x: 85, y: 64 })
  expect(byId["p-park"]).toEqual({ x: 43, y: 76 })
  const finale = payload(17)
  expect(finale.education?.quiz?.questions).toHaveLength(8)
  expect(finale.education?.activities.length).toBeGreaterThan(0)
  expect(finale.education?.glossary.length).toBeGreaterThan(0)
  expect(payload(1).education?.quiz).toBeNull()
})
