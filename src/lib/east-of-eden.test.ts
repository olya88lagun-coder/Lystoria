import { expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { edenChapters, edenChapterLabel } from "./eden-chapters"
import { buildWorldPayload } from "./world-payload"
import { guestFreeGrants } from "./guest-access"
import { getWorld } from "./worlds"
import { normalizeBookmarkForWork } from "./progress-server"
import { resolveDiscussionTarget } from "./discussion-target"
import { companionPrompts } from "./work-prompts"
import { localAiReply } from "./ai/local"
import { getWork } from "./works"
const id = "east-of-eden"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: edenChapterLabel(index) })
const payload = (index: number) => buildWorldPayload(id, ch(index), guestFreeGrants())
it("covers four parts and normalizes chapter boundaries", () => {
  expect(edenChapters).toHaveLength(55)
  expect(edenChapterLabel(12)).toBe("Часть II · глава 12")
  expect(edenChapterLabel(23)).toBe("Часть III · глава 23")
  expect(edenChapterLabel(34)).toBe("Часть IV · глава 34")
  expect(normalizeBookmarkForWork(id, { ...ch(55), label: "Глава 55" })?.label).toBe(edenChapterLabel(55))
  expect(normalizeBookmarkForWork(id, ch(56))).toBeNull()
})
it("hides later material and restores the earlier boundary on rewind", () => {
  expect(payload(0).unlocked.characters).toHaveLength(0)
  expect(JSON.stringify(payload(1))).not.toMatch(/Кэти Эймс|Абра Бэкон|Джо Валери|Деньги Кала получают|portraits\/east-of-eden\/cal.webp/)
  expect(payload(23).world?.understandingCheck).toBeUndefined()
  expect(payload(55).world?.understandingCheck?.questions).toHaveLength(6)
  expect(payload(1).unlocked.characters.map(c => c.id)).toHaveLength(0)
  expect(payload(55).unlocked.characters.length).toBeGreaterThan(10)
  expect(buildWorldPayload(id, ch(55), {}).world).toBeNull()
})
it("links discussion to unlocked scenes and keeps quiz references valid", () => {
  const world = getWorld(id)!
  const target = { kind: "character" as const, id: "cal" }
  expect(resolveDiscussionTarget(world, ch(1), target)).toBeNull()
  expect(resolveDiscussionTarget(world, ch(55), target)?.prompts).toContain("Как понять последнее слово Адама?")
  for (const q of payload(55).world!.understandingCheck!.questions) {
    expect(world.confusionNodes.some(n => n.id === q.topicId)).toBe(true)
    if (q.kind === "observation") expect(q.options.some(o => o.id === q.correctId)).toBe(true)
  }
  for (let i = 1; i <= 55; i++) {
    const unlocked = payload(i).unlocked
    for (const prompt of companionPrompts(getWork(id)!, ch(i))) {
      if (!unlocked.confusionNodes.length) continue
      expect(localAiReply("companion", prompt, { workTitle: "К востоку от Эдема", bookmarkLabel: ch(i).label, ...unlocked })).not.toMatch(/нет достаточно|нет подробного|Держу границу/)
    }
  }
})
it("ships every illustrated asset with the recorded hash", () => {
  const manifest = JSON.parse(readFileSync("docs/art/east-of-eden-manifest.json", "utf8"))
  for (const asset of manifest.assets) {
    expect(createHash("sha256").update(readFileSync(asset.output)).digest("hex")).toBe(asset.sha256)
  }
  const world = getWorld(id)!
  const paths = [world.atmosphere?.imageSrc, ...world.characters.map(c => c.portrait?.imageSrc), ...world.places.map(p => p.imageSrc)].filter(Boolean)
  for (const path of paths) expect(manifest.assets.some((a: {output: string}) => a.output === `content/media${path}`)).toBe(true)
})
