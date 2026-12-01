import { describe, expect, it } from "vitest"
import { DEFAULT_COMPANION } from "@/lib/work-prompts"
import { buildWorldPayload } from "@/lib/world-payload"

const chapter = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })

describe("buildWorldPayload", () => {
  it("hides curated depth when access is locked", () => {
    const payload = buildWorldPayload("chernobyl", {
      kind: "episode",
      season: 1,
      episode: 2,
      label: "E2",
    }, {})

    expect(payload.depth).toBe(false)
    expect(payload.world).toBeNull()
    expect(payload.chapterGuides).toEqual([])
    expect(payload.episodeGuides).toEqual([])
    expect(payload.unlocked.characters).toEqual([])
    expect(payload.companionPrompts).toEqual([...DEFAULT_COMPANION])
    expect(payload.confusionPrompts).toEqual([])
  })

  it("returns curated world when access is owned", () => {
    const payload = buildWorldPayload(
      "master-and-margarita",
      chapter(2),
      {
        "master-and-margarita": {
          access: "owned",
          source: "personal-beta",
        },
      }
    )

    expect(payload.depth).toBe(true)
    expect(payload.world?.characters.length).toBeGreaterThan(0)
    expect(payload.chapterGuides.length).toBeGreaterThan(0)
    expect(payload.unlocked.characters.length).toBeGreaterThan(0)
    expect(payload.companionPrompts.length).toBeGreaterThan(0)
  })

  it("keeps thin works without curated graphs", () => {
    const payload = buildWorldPayload("stalker", chapter(1), {})
    expect(payload.depth).toBe(false)
    expect(payload.world).toBeNull()
    expect(payload.dossierSummary).toMatch(/тонкий слой/i)
  })
})
