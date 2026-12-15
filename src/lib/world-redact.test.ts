import { describe, expect, it } from "vitest"
import { getWorld } from "@/lib/worlds"
import { redactWorldForBookmark } from "@/lib/world-redact"
import type { UnderstandingQuestion, World } from "@/lib/types"

describe("redactWorldForBookmark", () => {
  it("keeps silhouette slots but strips locked names and art", () => {
    const world = getWorld("chernobyl")!
    const redacted = redactWorldForBookmark(world, {
      kind: "episode",
      season: 1,
      episode: 1,
      label: "S01E01",
    })

    const locked = redacted.characters.filter((c) => !c.name)
    expect(locked.length).toBeGreaterThan(0)
    expect(locked.every((c) => !c.portrait && !c.role)).toBe(true)

    const open = redacted.characters.filter((c) => c.name)
    expect(open.every((c) => c.portrait?.imageSrc)).toBe(true)
    expect(
      redacted.confusionNodes.every((node) =>
        ["what-exploded"].includes(node.id)
      )
    ).toBe(true)
  })

  it("exposes Chernobyl legacy quiz only after E05", () => {
    const world = getWorld("chernobyl")!
    expect(
      redactWorldForBookmark(world, {
        kind: "episode",
        season: 1,
        episode: 4,
        label: "S01E04",
      }).understandingCheck
    ).toBeUndefined()
    expect(
      redactWorldForBookmark(world, {
        kind: "episode",
        season: 1,
        episode: 5,
        label: "S01E05",
      }).understandingCheck?.questions
    ).toHaveLength(6)
  })

  it("maps seasonal checks onto understandingCheck for the bookmark season only", () => {
    const q = (id: string): UnderstandingQuestion => ({
      id,
      title: id,
      topicId: "t",
      kind: "reflection",
      options: [{ id: "a", text: "a", feedback: "f" }],
    })
    const base = getWorld("chernobyl")!
    const world: World = {
      ...base,
      workId: "example-long",
      understandingCheck: undefined,
      understandingChecks: [
        {
          season: 1,
          unlockedAt: { kind: "episode", season: 1, episode: 9, label: "S01E09" },
          questions: [q("s1")],
        },
        {
          season: 2,
          unlockedAt: { kind: "episode", season: 2, episode: 10, label: "S02E10" },
          questions: [q("s2")],
        },
      ],
    }
    expect(
      redactWorldForBookmark(world, {
        kind: "episode",
        season: 2,
        episode: 5,
        label: "S02E05",
      }).understandingCheck
    ).toBeUndefined()
    expect(
      redactWorldForBookmark(world, {
        kind: "episode",
        season: 1,
        episode: 9,
        label: "S01E09",
      }).understandingCheck?.questions[0]?.id
    ).toBe("s1")
    expect(
      redactWorldForBookmark(world, {
        kind: "episode",
        season: 2,
        episode: 10,
        label: "S02E10",
      }).understandingCheck?.questions[0]?.id
    ).toBe("s2")
  })
})
