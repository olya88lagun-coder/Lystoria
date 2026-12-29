import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { buildWorldPayload } from "@/lib/world-payload"
import { getWork } from "@/lib/works"
import { getWorld, getUnlockedWorld } from "@/lib/worlds"
import {
  canOpenShutterIslandAnalysis,
  shutterIslandCompletedBookmark,
} from "@/lib/shutter-island-workspace"
import { resolveDiscussionTarget } from "@/lib/discussion-target"
import { isGuestFreeWorld } from "@/lib/guest-access"

const id = "shutter-island"

describe("shutter-island world", () => {
  it("registers work, header, free access and gate", () => {
    expect(getWork(id)?.hasWorld).toBe(true)
    expect(getWork(id)?.headerSrc).toBe("/places/shutter-island/header.webp")
    expect(getWork(id)?.coverSrc).toBe("/brand/covers/shutter-island.webp")
    expect(isGuestFreeWorld(id)).toBe(true)
    expect(canOpenShutterIslandAnalysis({ kind: "timecode", seconds: 0, label: "Начало" })).toBe(
      false
    )
    expect(canOpenShutterIslandAnalysis(shutterIslandCompletedBookmark())).toBe(true)
  })

  it("keeps full materials locked until completed viewing", () => {
    const early = getUnlockedWorld(id, { kind: "timecode", seconds: 0, label: "Начало" })
    expect(early.characters).toEqual([])
    expect(early.places).toEqual([])
    expect(early.confusionNodes).toEqual([])

    const full = getUnlockedWorld(id, shutterIslandCompletedBookmark())
    expect(full.characters).toHaveLength(7)
    expect(full.places).toHaveLength(6)
    expect(full.confusionNodes).toHaveLength(7)
    expect(getWorld(id)?.understandingCheck?.questions).toHaveLength(6)
    expect(full.timeline.filter((e) => e.axis === "chronology")).toHaveLength(5)
    expect(full.timeline.filter((e) => e.axis === "film-order")).toHaveLength(4)
  })

  it("does not reveal the ending from a timecode alone", () => {
    const time = { ...shutterIslandCompletedBookmark(), label: "2:18:00" }
    expect(canOpenShutterIslandAnalysis(time)).toBe(false)
    const payload = buildWorldPayload(id, time, { [id]: { access: "owned", source: "test" } })
    expect(payload.unlocked.characters).toEqual([])
    expect(payload.unlocked.timeline).toEqual([])
    expect(payload.unlocked.confusionNodes).toEqual([])
    expect(JSON.stringify(payload.world)).not.toMatch(/Лэддис|Лестер Шиэн|Andrew Laeddis/)
  })

  it("connects every answer to a scene and leaves both interpretations ungraded", () => {
    const world = getWorld(id)!
    const questions = world.understandingCheck!.questions
    expect(questions.filter(q => q.kind === "reflection")).toHaveLength(2)
    for (const q of questions) {
      expect(world.confusionNodes.some(node => node.id === q.topicId)).toBe(true)
      if (q.kind === "reflection") expect(q).not.toHaveProperty("correctId")
      else expect(q.options.map(option => option.id)).toContain(q.correctId)
    }
  })

  it("resolves discussion targets after viewing", () => {
    const world = getWorld(id)!
    const subject = resolveDiscussionTarget(world, shutterIslandCompletedBookmark(), {
      kind: "character",
      id: "teddy",
    })
    expect(subject?.label).toBe("Тедди Дэниелс")
    expect(subject?.prompts.length).toBeGreaterThan(0)
  })

  it("locks art hashes in the manifest and preserves cover", () => {
    const manifest = JSON.parse(
      readFileSync("docs/art/2026-12-08-shutter-island-art-manifest.json", "utf8")
    )
    expect(manifest.files).toHaveLength(14)
    expect(manifest.coverUntouched).toBe("content/media/brand/covers/shutter-island.webp")
    for (const file of manifest.files) {
      const bytes = readFileSync(file.path)
      expect(bytes.length).toBe(file.bytes)
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(file.sha256)
    }
  })

  it("builds payload with access", () => {
    const payload = buildWorldPayload(id, shutterIslandCompletedBookmark(), {
      [id]: { access: "owned", source: "test" },
    })
    expect(payload.world?.workId).toBe(id)
    expect(payload.unlocked.characters.length).toBe(7)
  })
})
