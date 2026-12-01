import { describe, expect, it } from "vitest"
import { companionPrompts } from "@/lib/work-prompts"
import { getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"

const ep = (episode: number) =>
  ({
    kind: "episode" as const,
    season: 1,
    episode,
    label: `S01E${String(episode).padStart(2, "0")}`,
  })

describe("Friends closed world", () => {
  it("marks Друзья as a series closed world with S01 grid", () => {
    const work = getWork("friends")
    expect(work?.title).toBe("Друзья")
    expect(work?.kind).toBe("series")
    expect(work?.hasWorld).toBe(true)
    expect(getWorld("friends")?.episodeGuides?.length).toBe(24)
    expect(getWorld("friends")?.episodeGuides?.at(-1)?.episode).toBe(24)
  })

  it("unlocks the six friends in the pilot", () => {
    const view = getUnlockedWorld("friends", ep(1))
    expect(view.characters.map((c) => c.id).sort()).toEqual(
      ["chandler", "joey", "monica", "phoebe", "rachel", "ross"].sort()
    )
    expect(view.places.some((p) => p.id === "central-perk")).toBe(true)
  })

  it("serves Friends companion chips by episode", () => {
    const work = getWork("friends")!
    const prompts = companionPrompts(work, ep(1))
    expect(prompts.some((p) => p.includes("Рэйчел") || p.includes("Моник"))).toBe(
      true
    )
  })

  it("ships cover, portraits and Central Perk art", () => {
    const work = getWork("friends")!
    const world = getWorld("friends")!
    expect(work.coverSrc).toMatch(/covers\/friends/)
    expect(world.atmosphere?.imageSrc).toMatch(/atmospheres\/friends/)
    expect(world.characters.every((c) => c.portrait?.imageSrc)).toBe(true)
    expect(
      world.places.find((p) => p.id === "central-perk")?.imageSrc
    ).toBeTruthy()
  })
})
