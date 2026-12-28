import { expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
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
  expect(JSON.stringify(payload(1))).not.toMatch(/Кэти Эймс|Абра Бэкон|Джо Валери|В День благодарения|азалии|portraits\/east-of-eden\/cal.webp/)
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
it("lists the illustrated novel under both filters", () => {
  const entry = filterCatalog(catalogEntries(), { kind: "book", level: "world", readyWorld: true })
    .find(item => item.workId === id)!
  expect(catalogReadinessLabel(entry)).toBe("Мир создан")
  expect(entry.coverage).toContain("Четыре части, 55 глав")
})

it("keeps each hint, event and family connection within the chapter just read", () => {
  const world = getWorld(id)!
  expect(new Set(world.places.map(place => place.imageSrc)).size).toBe(9)
  expect(world.characters.every(person => person.portrait?.imageSrc)).toBe(true)
  for (let i = 1; i <= 55; i++) {
    const { chapterGuides, unlocked } = payload(i)
    expect(chapterGuides[i - 1]?.hint).toBeTruthy()
    expect(chapterGuides.slice(i).some(guide => guide.hint)).toBe(false)
    const people = new Set(unlocked.characters.map(c => c.id))
    const places = new Set(unlocked.places.map(p => p.id))
    for (const event of unlocked.timeline) {
      expect(event.characterIds?.every(key => people.has(key))).toBe(true)
      expect(event.placeIds?.every(key => places.has(key))).toBe(true)
    }
  }
  expect(payload(15).unlocked.characters.some(c => c.id === "lee")).toBe(true)
  expect(payload(26).unlocked.characters.some(c => c.id === "abra")).toBe(false)
  expect(payload(27).unlocked.characters.some(c => c.id === "abra")).toBe(true)
  expect(payload(54).world?.understandingCheck).toBeUndefined()
})

it("changes portraits with the bookmark and restores them on rewind", () => {
  for (const [key, index, file] of [
    ["charles", 6, "charles-scar"], ["adam", 13, "adam-grown"], ["lee", 24, "lee-book"],
    ["cal", 24, "cal-school"], ["aron", 24, "aron-school"], ["cal", 38, "cal-grown"],
    ["aron", 38, "aron-grown"], ["abra", 38, "abra-grown"],
  ] as const) {
    const current = payload(index)
    for (const cast of [current.world!.characters, current.unlocked.characters]) {
      expect(cast.find(c => c.id === key)?.portrait?.imageSrc).toContain(file + ".webp")
    }
    expect(JSON.stringify(payload(index - 1))).not.toContain(file + ".webp")
  }
})

it("ships every illustrated asset with the recorded hash", () => {
  const manifest = JSON.parse(readFileSync("docs/art/east-of-eden-manifest.json", "utf8"))
  for (const asset of manifest.assets) {
    expect(createHash("sha256").update(readFileSync(asset.output)).digest("hex")).toBe(asset.sha256)
  }
  const world = getWorld(id)!
  const paths = [world.atmosphere?.imageSrc, ...[3, 6, 22, 27, 55].flatMap(i => payload(i).unlocked.characters.map(c => c.portrait?.imageSrc)), ...world.places.map(p => p.imageSrc)].filter(Boolean)
  for (const path of paths) expect(manifest.assets.some((a: {output: string}) => a.output === `content/media${path}`)).toBe(true)
})
