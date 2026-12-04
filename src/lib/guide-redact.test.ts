import { describe, expect, it } from "vitest"
import {
  redactChapterGuides,
  redactEpisodeGuides,
} from "@/lib/guide-redact"
import { getWorld } from "@/lib/worlds"

describe("guide redact", () => {
  it("keeps future chapter numbers but hides titles and hints", () => {
    const world = getWorld("beartown")!
    const guides = redactChapterGuides(world.chapterGuides, {
      kind: "chapter",
      index: 3,
      label: "Глава 3",
    })

    const open = guides.find((g) => g.index === 3)
    const future = guides.find((g) => g.index === 24)
    expect(open?.hint.length).toBeGreaterThan(0)
    expect(future?.label).toBe("Глава 24")
    expect(future?.hint).toBe("")
  })

  it("keeps future episode labels but clears their hints", () => {
    const world = getWorld("friends")!
    const guides = redactEpisodeGuides(world.episodeGuides, {
      kind: "episode",
      season: 1,
      episode: 2,
      label: "S01E02",
    })

    expect(guides.length).toBeGreaterThan(24)
    expect(
      guides.find((g) => g.season === 1 && g.episode === 2)?.hint.length
    ).toBeGreaterThan(0)
    expect(
      guides.find((g) => g.season === 1 && g.episode === 24)?.hint
    ).toBe("")
    expect(
      guides.find((g) => g.season === 2 && g.episode === 1)?.hint
    ).toBe("")
  })
})
