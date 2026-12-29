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

  it("keeps future guide labels but strips their hints", () => {
    const payload = buildWorldPayload(
      "friends",
      {
        kind: "episode",
        season: 1,
        episode: 2,
        label: "S01E02",
      },
      {
        friends: { access: "owned", source: "personal-beta" },
      }
    )

    expect(payload.episodeGuides.length).toBeGreaterThan(24)
    expect(
      payload.episodeGuides.find((g) => g.season === 1 && g.episode === 2)?.hint
        .length
    ).toBeGreaterThan(0)
    expect(
      payload.episodeGuides.find((g) => g.season === 1 && g.episode === 24)?.hint
    ).toBe("")
    expect(
      payload.world?.episodeGuides?.find(
        (g) => g.season === 1 && g.episode === 24
      )?.hint
    ).toBe("")
    expect(
      payload.episodeGuides.find((g) => g.season === 2 && g.episode === 1)?.hint
    ).toBe("")
  })

  it("redacts locked character identity even when access is owned", () => {
    const payload = buildWorldPayload(
      "master-and-margarita",
      chapter(1),
      {
        "master-and-margarita": {
          access: "owned",
          source: "personal-beta",
        },
      }
    )

    const locked = payload.world?.characters.filter((c) => !c.name) ?? []
    expect(locked.length).toBeGreaterThan(0)
    for (const character of locked) {
      expect(character.portrait).toBeUndefined()
      expect(character.role).toBeUndefined()
    }
    const openNames = (payload.world?.characters ?? [])
      .filter((c) => c.name)
      .map((c) => c.name)
    expect(openNames.length).toBe(payload.unlocked.characters.length)
    expect(
      payload.world?.confusionNodes.every((node) =>
        payload.unlocked.confusionNodes.some((u) => u.id === node.id)
      )
    ).toBe(true)
  })

  it("keeps the Dead Poets Society graph private without a grant", () => {
    const payload = buildWorldPayload("dead-poets-society", { kind: "timecode", seconds: 0, label: "Начало" }, {})
    expect(payload.depth).toBe(false)
    expect(payload.world).toBeNull()
    expect(payload.unlocked.characters).toEqual([])
  })
})
