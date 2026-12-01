import { describe, expect, it } from "vitest"
import { getWorld } from "@/lib/worlds"
import { redactWorldForBookmark } from "@/lib/world-redact"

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
})
