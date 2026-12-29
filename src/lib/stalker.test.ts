import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { buildWorldPayload } from "@/lib/world-payload"
import { getWork } from "@/lib/works"
import { getWorld, getUnlockedWorld } from "@/lib/worlds"
import { canOpenStalkerAnalysis, stalkerCompletedBookmark } from "@/lib/stalker-workspace"
import { resolveDiscussionTarget } from "@/lib/discussion-target"
import { isGuestFreeWorld } from "@/lib/guest-access"

const id = "stalker"

describe("stalker world", () => {
  it("registers work, header, free access and gate", () => {
    expect(getWork(id)?.hasWorld).toBe(true)
    expect(getWork(id)?.headerSrc).toBe("/places/stalker/header.webp")
    expect(getWork(id)?.coverSrc).toBe("/brand/covers/stalker.webp")
    expect(isGuestFreeWorld(id)).toBe(true)
    expect(canOpenStalkerAnalysis({ kind: "timecode", seconds: 0, label: "Начало" })).toBe(false)
    expect(canOpenStalkerAnalysis(stalkerCompletedBookmark())).toBe(true)
  })

  it("keeps full materials locked until completed viewing", () => {
    const early = getUnlockedWorld(id, { kind: "timecode", seconds: 0, label: "Начало" })
    expect(early.characters).toEqual([])
    expect(early.places).toEqual([])
    expect(early.confusionNodes).toEqual([])

    const full = getUnlockedWorld(id, stalkerCompletedBookmark())
    expect(full.characters).toHaveLength(5)
    expect(full.places).toHaveLength(5)
    expect(full.confusionNodes).toHaveLength(7)
    expect(getWorld(id)?.understandingCheck?.questions).toHaveLength(6)
    expect(full.timeline.filter(event => event.axis === "zone-path")).toHaveLength(6)
    expect(full.confusionNodes.find(node => node.id === "room-threshold")?.imageSrc).toBe(
      "/places/stalker/room-threshold.webp"
    )
    expect(full.places.every(place => place.id !== "room-threshold")).toBe(true)
  })

  it("resolves discussion targets after viewing", () => {
    const world = getWorld(id)!
    const subject = resolveDiscussionTarget(world, stalkerCompletedBookmark(), {
      kind: "character",
      id: "stalker",
    })
    expect(subject?.label).toBe("Сталкер")
    expect(subject?.prompts.length).toBeGreaterThan(0)
  })

  it("locks art hashes in the manifest and preserves cover", () => {
    const manifest = JSON.parse(readFileSync("docs/art/2026-12-08-stalker-art-manifest.json", "utf8"))
    expect(manifest.files).toHaveLength(12)
    expect(manifest.coverUntouched).toBe("content/media/brand/covers/stalker.webp")
    for (const file of manifest.files) {
      const bytes = readFileSync(file.path)
      expect(bytes.length).toBe(file.bytes)
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(file.sha256)
    }
  })

  it("builds payload with access", () => {
    const payload = buildWorldPayload(id, stalkerCompletedBookmark(), {
      [id]: { access: "owned", source: "test" },
    })
    expect(payload.world?.workId).toBe(id)
    expect(payload.unlocked.characters.length).toBe(5)
  })
})

it("keeps the complete illustrated film discoverable and free", () => {
  const work = getWork("stalker")!
  expect(work.durationMinutes).toBe(163)
  expect(isGuestFreeWorld(work.id)).toBe(true)
  const entries = catalogEntries()
  for (const filters of [{ readyWorld: true }, { level: "world" as const }, { readyWorld: true, level: "world" as const }]) {
    const hits = filterCatalog(entries, { ...filters, kind: "film", query: "Сталкер" })
    const entry = hits.find(e => e.workId === work.id)!
    expect(entry).toBeDefined()
    expect(catalogReadinessLabel(entry)).toBe("Мир создан")
    expect(entry).toMatchObject({ freeMaterials: true, coverage: "5 героев · 5 мест · 7 разборов и 6 вопросов после полного просмотра" })
    expect(entry.materials).toContain("Проверка понимания")
    expect(entry.materials).toContain("Путь по Зоне")
  }
})

it("keeps all route and question links resolvable after confirmation only", () => {
  const world = getWorld(id)!
  const timeOnly = { kind: "timecode" as const, seconds: 9780, label: "На 2 ч 43 мин" }
  expect(canOpenStalkerAnalysis(timeOnly)).toBe(false)
  for (const q of world.understandingCheck!.questions) {
    expect(world.confusionNodes.some(n => n.id === q.topicId)).toBe(true)
    expect(q.options).toHaveLength(3)
    if (q.kind === "observation") expect(q.options.some(o => o.id === q.correctId)).toBe(true)
  }
  for (const e of world.timeline) {
    for (const place of e.placeIds ?? []) expect(world.places.some(p => p.id === place)).toBe(true)
    for (const person of e.characterIds ?? []) expect(world.characters.some(c => c.id === person)).toBe(true)
  }
})
