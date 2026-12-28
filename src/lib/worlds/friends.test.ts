import { describe, expect, it } from "vitest"
import { getSeriesShell, isActiveInSeriesSeason } from "@/lib/series-shell"
import { readingProgress } from "@/lib/reading-progress"
import { buildWorldPayload } from "@/lib/world-payload"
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
    expect(guides.filter((g) => g.season === 4)).toHaveLength(24)
    expect(guides.at(-1)).toMatchObject({ season: 4, episode: 24 })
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

    const beforeBeach = getUnlockedWorld("friends", ep(3, 24))
    expect(beforeBeach.places.some((p) => p.id === "beach-house")).toBe(false)
    const s3 = getUnlockedWorld("friends", ep(3, 25))
    expect(s3.characters.some((c) => c.id === "frank-jr")).toBe(true)
    expect(s3.places.some((p) => p.id === "beach-house")).toBe(true)
    expect(s3.confusionNodes.some((n) => n.id === "break-and-beach")).toBe(true)

    const beforeEmily = getUnlockedWorld("friends", ep(4, 13))
    expect(beforeEmily.characters.some((c) => c.id === "emily")).toBe(false)
    const s4 = getUnlockedWorld("friends", ep(4, 14))
    const relationships = (episode: number) => buildWorldPayload(
      "friends", ep(4, episode), { friends: { access: "owned", source: "test" } }
    ).world!.relations
    expect(relationships(14).some((r) => r.relation.includes("пожениться"))).toBe(false)
    expect(relationships(19).some((r) => r.relation.includes("пожениться"))).toBe(true)
    expect(s4.characters.some((c) => c.id === "emily")).toBe(true)
    expect(s4.characters.some((c) => c.id === "kathy")).toBe(true)
    expect(s4.characters.some((c) => c.id === "mike")).toBe(false)
  })

  it("serves Friends companion chips by episode and season", () => {
    const work = getWork("friends")!
    const s1 = companionPrompts(work, ep(1, 1))
    expect(s1.join(" ")).toContain("Моник")
    const s3 = companionPrompts(work, ep(3, 22))
    expect(s3.join(" ")).toContain("Росс")
    expect(s3.join(" ")).not.toMatch(/пляж|Эмили/)
  })

  it("keeps every episode, scene and season check aligned on the server", () => {
    const shell = getSeriesShell("friends")!
    expect(shell.partialSeries).toBe(true)
    expect(shell.seasons.map(s => s.episodeCount)).toEqual([24, 24, 25, 24])
    const raw = getWorld("friends")!
    const all = raw.episodeGuides!
    expect(new Set(raw.confusionNodes.map(n => n.id)).size).toBe(97)
    expect(new Set(raw.timeline.map(n => n.id)).size).toBe(97)
    const read = (s: number, e: number) => buildWorldPayload(
      "friends", ep(s, e), { friends: { access: "owned", source: "test" } }
    )
    expect(read(1, 0).world?.confusionNodes).toHaveLength(0)
    for (const [index, { season, episode }] of all.entries()) {
      const data = read(season, episode)
      const world = data.world!
      expect(data.episodeGuides.filter(g => g.hint)).toHaveLength(index + 1)
      expect(world.confusionNodes).toHaveLength(index + 1)
      expect(world.confusionNodes.at(-1)?.unlockedAt).toMatchObject({ season, episode })
      expect(world.confusionNodes.at(-1)?.discussionQuestion).toMatch(/\?$/)
      const event = world.timeline[index]
      expect(event.unlockedAt).toMatchObject({ season, episode })
      expect(event.label).toBeTruthy()
      for (const id of [...(event.characterIds ?? []), ...(event.placeIds ?? [])]) {
        const item = [...world.characters, ...world.places].find(p => p.id === id)!
        expect(item.name).toBeTruthy()
        expect(isActiveInSeriesSeason(item.unlockedAt, season, item.seasons)).toBe(true)
      }
      const next = data.episodeGuides[index + 1]
      if (next) expect(next.label).toMatch(/^S\d\dE\d\d$/)
      expect(readingProgress("friends", ep(season, episode))).toMatchObject({ current: index + 1, total: 97 })
      if (episode !== shell.seasons[season - 1].episodeCount) {
        expect(world.understandingCheck).toBeUndefined()
        continue
      }
      const questions = world.understandingCheck!.questions
      expect(questions.filter(q => q.kind === "observation")).toHaveLength(4)
      expect(questions.filter(q => q.kind === "reflection")).toHaveLength(2)
      for (const q of questions) {
        const topic = world.confusionNodes.find(n => n.id === q.topicId)!
        expect(topic.unlockedAt).toMatchObject({ season })
        expect(q.options.every(o => o.feedback.trim())).toBe(true)
        if (q.kind === "observation") expect(q.options.some(o => o.id === q.correctId)).toBe(true)
      }
    }
    expect(read(4, 14).world!.understandingCheck).toBeUndefined()
    expect(read(1, 1).world!.confusionNodes).toHaveLength(1)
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
