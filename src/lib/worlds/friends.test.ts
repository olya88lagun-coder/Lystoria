import { describe, expect, it } from "vitest"
import { companionPrompts } from "@/lib/work-prompts"
import { getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"
import { FRIENDS_EPISODE_COUNTS } from "@/lib/worlds/friends-episodes"

const ep = (season: number, episode: number) =>
  ({
    kind: "episode" as const,
    season,
    episode,
    label: `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`,
  })

describe("Friends closed world", () => {
  it("marks Друзья as a multi-season series closed world", () => {
    const work = getWork("friends")
    const guides = getWorld("friends")?.episodeGuides ?? []
    expect(work?.title).toBe("Друзья")
    expect(work?.kind).toBe("series")
    expect(work?.hasWorld).toBe(true)
    expect(guides).toHaveLength(
      FRIENDS_EPISODE_COUNTS[1] +
        FRIENDS_EPISODE_COUNTS[2] +
        FRIENDS_EPISODE_COUNTS[3] +
        FRIENDS_EPISODE_COUNTS[4]
    )
    expect(guides.filter((g) => g.season === 1)).toHaveLength(24)
    expect(guides.filter((g) => g.season === 2)).toHaveLength(24)
    expect(guides.filter((g) => g.season === 3)).toHaveLength(25)
    expect(guides.filter((g) => g.season === 4)).toHaveLength(14)
    expect(guides.at(-1)).toMatchObject({ season: 4, episode: 14 })
  })

  it("unlocks the six friends in the pilot and keeps S02 guests locked", () => {
    const view = getUnlockedWorld("friends", ep(1, 1))
    expect(view.characters.map((c) => c.id).sort()).toEqual(
      ["chandler", "joey", "monica", "phoebe", "rachel", "ross"].sort()
    )
    expect(view.places.some((p) => p.id === "central-perk")).toBe(true)
    expect(view.characters.some((c) => c.id === "julie")).toBe(false)
  })

  it("opens S02–S04 layers by season bookmark", () => {
    const s2 = getUnlockedWorld("friends", ep(2, 7))
    expect(s2.characters.some((c) => c.id === "julie")).toBe(true)
    expect(s2.timeline.some((t) => t.id === "ross-learns")).toBe(true)
    expect(s2.characters.some((c) => c.id === "frank-jr")).toBe(false)

    const s3 = getUnlockedWorld("friends", ep(3, 22))
    expect(s3.characters.some((c) => c.id === "frank-jr")).toBe(true)
    expect(s3.places.some((p) => p.id === "beach-house")).toBe(true)
    expect(s3.confusionNodes.some((n) => n.id === "break-and-beach")).toBe(true)

    const s4 = getUnlockedWorld("friends", ep(4, 12))
    expect(s4.characters.some((c) => c.id === "emily")).toBe(true)
    expect(s4.characters.some((c) => c.id === "kathy")).toBe(true)
    expect(s4.characters.some((c) => c.id === "mike")).toBe(false)
  })

  it("serves Friends companion chips by episode and season", () => {
    const work = getWork("friends")!
    const s1 = companionPrompts(work, ep(1, 1))
    expect(s1.some((p) => p.includes("Рэйчел") || p.includes("Моник"))).toBe(
      true
    )
    const s3 = companionPrompts(work, ep(3, 22))
    expect(s3.some((p) => p.includes("пляж") || p.includes("разрыв"))).toBe(
      true
    )
  })

  it("ships cover, curated portraits and place art including later-season faces", () => {
    const work = getWork("friends")!
    const world = getWorld("friends")!
    expect(work.coverSrc).toMatch(/covers\/friends/)
    expect(world.atmosphere?.imageSrc).toMatch(/atmospheres\/friends/)
    expect(world.characters.every((c) => c.portrait?.imageSrc)).toBe(true)
    expect(world.places.every((p) => p.imageSrc)).toBe(true)
    for (const id of ["emily", "kathy", "mike", "mona", "charlie", "gunther"]) {
      expect(world.characters.find((c) => c.id === id)?.portrait?.imageSrc).toMatch(
        new RegExp(`/portraits/friends/${id}\\.jpg$`)
      )
    }
  })
})
