import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { buildWorldPayload } from "@/lib/world-payload"
import { getWork } from "@/lib/works"
import { getWorld } from "@/lib/worlds"
import { guestFreeGrants, isGuestFreeWorld } from "@/lib/guest-access"
import { resolveDiscussionTarget } from "@/lib/discussion-target"
import { companionPrompts } from "@/lib/work-prompts"
import { localAiReply } from "@/lib/ai/local"
import { normalizeBookmarkForWork } from "@/lib/progress-server"
import { getBookWorkspace } from "@/lib/book-workspaces"
import { catalogEntries } from "@/lib/catalog"

const id = "eugene-onegin"
const ch = (index: number) => ({
  kind: "chapter" as const,
  index,
  label: index ? `Глава ${index}` : "Начало",
})
const payload = (index: number) => buildWorldPayload(id, ch(index), guestFreeGrants())

describe("eugene-onegin world", () => {
  it("registers work, book workspace, free access and eight chapters", () => {
    expect(getWork(id)?.hasWorld).toBe(true)
    expect(getWork(id)?.headerSrc).toBe("/places/eugene-onegin/header.webp")
    expect(getWork(id)?.coverSrc).toBe("/brand/covers/eugene-onegin.webp")
    expect(getBookWorkspace(id)?.chapters).toBe(8)
    expect(isGuestFreeWorld(id)).toBe(true)
    expect(getWorld(id)?.chapterGuides).toHaveLength(8)
    expect(normalizeBookmarkForWork(id, ch(1))?.label).toBe("Глава 1. Петербургский день")
    expect(normalizeBookmarkForWork(id, ch(8))?.label).toBe("Глава 8. Петербургский зал")
    expect(normalizeBookmarkForWork(id, ch(9))).toBeNull()
    expect(catalogEntries().find((entry) => entry.workId === id)?.level).toBe("world")
    expect(catalogEntries().find((entry) => entry.workId === id)?.worldReadiness).toBe("ready")
    expect(catalogEntries().find((entry) => entry.workId === id)?.freeMaterials).toBe(true)
  })

  it("opens classic education layers by chapter and quiz when finished", () => {
    expect(payload(1).education?.glossary.length).toBeGreaterThan(0)
    expect(payload(8).education?.glossary.every((entry) => entry.theme)).toBe(true)
    expect(payload(1).education?.quiz).toBeNull()
    expect(payload(8).education?.quiz?.questions.length).toBeGreaterThanOrEqual(8)
    expect(payload(8).education?.stanzaLesson).toBeTruthy()
    expect(payload(8).education?.stanzaLesson?.reveal?.lines).toHaveLength(14)
    expect(payload(2).education?.letterArtifact).toBeNull()
    expect(payload(3).education?.letterArtifact?.id).toBe("tatiana-letter")
    expect(payload(3).education?.motiveScenes?.map((scene) => scene.id)).toContain("motive-letter")
    expect(payload(3).education?.motiveScenes?.map((scene) => scene.id)).not.toContain("motive-duel")
    expect(payload(8).education?.motiveScenes).toHaveLength(4)
    expect(payload(1).education?.creationTimeline?.length).toBeGreaterThan(0)
    expect(payload(8).education?.heroRoute?.at(-1)?.placeId).toBe("petersburg-hall")
  })

  it("keeps later places and the quiz closed until their chapters", () => {
    expect(payload(0).depth).toBe(true)
    expect(JSON.stringify(payload(1))).not.toMatch(/tatiana\.webp|writing-desk\.webp|winter-clearing\.webp|petersburg-hall\.webp/i)
    expect(payload(1).unlocked.characters.map((c) => c.id)).toEqual(["onegin"])
    expect(payload(2).unlocked.characters.map((c) => c.id)).toEqual(
      expect.arrayContaining(["onegin", "tatiana", "lenskii", "olga"]),
    )
    expect(payload(3).unlocked.places.map((p) => p.id)).toContain("writing-desk")
    expect(payload(5).unlocked.places.map((p) => p.id)).not.toContain("winter-clearing")
    expect(payload(6).unlocked.places.map((p) => p.id)).toContain("winter-clearing")
    expect(payload(7).unlocked.places.map((p) => p.id)).not.toContain("petersburg-hall")
    expect(payload(8).unlocked.places.map((p) => p.id)).toContain("petersburg-hall")
    expect(payload(7).world?.understandingCheck).toBeUndefined()
    expect(payload(8).world?.understandingCheck?.questions).toHaveLength(10)
  })

  it("opens every prepared topic at its reading boundary", () => {
    for (const node of getWorld(id)!.confusionNodes) {
      if (node.unlockedAt.kind !== "chapter") throw new Error("Book boundary expected")
      expect(payload(node.unlockedAt.index - 1).unlocked.confusionNodes.map((n) => n.id)).not.toContain(node.id)
      expect(payload(node.unlockedAt.index).unlocked.confusionNodes.map((n) => n.id)).toContain(node.id)
    }
    expect(resolveDiscussionTarget(payload(5).world, ch(5), { kind: "place", id: "winter-clearing" })).toBeNull()
    expect(resolveDiscussionTarget(payload(6).world, ch(6), { kind: "place", id: "winter-clearing" })?.label).toBe(
      "Зимняя поляна",
    )
    expect(resolveDiscussionTarget(payload(8).world, ch(8), { kind: "character", id: "tatiana" })?.prompts.length).toBeGreaterThan(0)
  })

  it("uses eight textual facts and two ungraded readings with valid topics", () => {
    const questions = payload(8).world!.understandingCheck!.questions
    expect(questions.filter((q) => q.kind === "observation")).toHaveLength(8)
    expect(questions.filter((q) => q.kind === "reflection")).toHaveLength(2)
    for (const q of questions) {
      expect(payload(8).unlocked.confusionNodes.some((n) => n.id === q.topicId)).toBe(true)
      if (q.kind === "reflection") expect(q.correctId).toBeUndefined()
      else expect(q.options.some((o) => o.id === q.correctId)).toBe(true)
    }
  })

  it("grounds companion prompts in unlocked material", () => {
    for (const index of [1, 2, 3, 4, 6, 8]) {
      const unlocked = payload(index).unlocked
      for (const prompt of companionPrompts(getWork(id)!, ch(index))) {
        const reply = localAiReply("companion", prompt, {
          workTitle: "Евгений Онегин",
          bookmarkLabel: `Глава ${index}`,
          ...unlocked,
        })
        expect(reply, `${index}: ${prompt}`).not.toMatch(/нет достаточно|нет подробного|Держу границу/)
      }
    }
  })

  it("locks art hashes in the manifest and preserves cover", () => {
    const manifest = JSON.parse(readFileSync("docs/art/2026-12-08-onegin-art-manifest.json", "utf8"))
    expect(manifest.files).toHaveLength(14)
    expect(manifest.files.some((file: { path: string }) => file.path.endsWith("petersburg-youth.webp"))).toBe(true)
    expect(manifest.coverUntouched).toBe("content/media/brand/covers/eugene-onegin.webp")
    for (const file of manifest.files) {
      const bytes = readFileSync(file.path)
      expect(bytes.length).toBe(file.bytes)
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(file.sha256)
    }
    expect(getWork(id)?.coverSrc).toBe("/brand/covers/eugene-onegin.webp")
  })
})
