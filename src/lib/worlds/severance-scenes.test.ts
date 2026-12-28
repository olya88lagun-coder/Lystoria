import { describe, expect, it } from "vitest"
import { isUnlocked } from "@/lib/bookmark"
import { resolveDiscussionTarget } from "@/lib/discussion-target"
import { getSeriesShell, seriesEpisodeBookmark } from "@/lib/series-shell"
import { redactWorldForBookmark } from "@/lib/world-redact"
import { severanceWorld as world } from "./severance"

const shell = getSeriesShell("severance")!
const guides = world.episodeGuides!

describe("Severance episode scenes", () => {
  it("does not give away the gala in the public credits or the early character cards", () => {
    expect(JSON.stringify(shell.about)).not.toMatch(/Хелена|Хеленой|Хелли Р\. \//)
    const early = redactWorldForBookmark(world, seriesEpisodeBookmark(shell, 8, 1))
    expect(JSON.stringify(early)).not.toMatch(/Хелен[ауыеой]|Лощина Горя|Холодная гавань/)
    expect(early.episodeGuides?.[8]?.label).toBe("S01E09")
    expect(early.understandingCheck).toBeUndefined()
  })

  it("has one unique discussion and timeline entry for every episode", () => {
    expect(shell.episodeScenes).toBe(true)
    expect(new Set(world.confusionNodes.map(n => n.id)).size).toBe(19)
    expect(new Set(world.timeline.map(e => e.id)).size).toBe(19)
    expect(guides).toHaveLength(19)
  })

  it.each(guides)("releases exactly the scene for $season / $episode and earlier", guide => {
    const bookmark = seriesEpisodeBookmark(shell, guide.episode, guide.season)
    const visible = redactWorldForBookmark(world, bookmark)
    const expected = guides.indexOf(guide) + 1
    expect(visible.timeline.filter(e => e.label)).toHaveLength(expected)
    expect(visible.confusionNodes).toHaveLength(expected)
    expect(visible.episodeGuides?.filter(g => g.hint)).toHaveLength(expected)
    for (const node of world.confusionNodes) {
      const subject = resolveDiscussionTarget(visible, bookmark, { kind: "scene", id: node.id })
      expect(Boolean(subject)).toBe(isUnlocked(node.unlockedAt, bookmark))
    }
    const scene = visible.confusionNodes.at(-1)!
    const event = visible.timeline[expected - 1]
    expect(scene.unlockedAt).toEqual(bookmark)
    expect(event.unlockedAt).toEqual(bookmark)
    expect(scene.discussionQuestion).toMatch(/\?$/)
    expect(scene.imageSrc).toBeTruthy()
    expect(event.characterIds).toEqual(world.timeline[expected - 1].characterIds)
    expect(event.placeIds).toEqual(world.timeline[expected - 1].placeIds)
    for (const g of visible.episodeGuides!.slice(expected)) {
      expect(g.label).toMatch(/^S\d\dE\d\d$/)
      expect(g.hint).toBe("")
    }
    const final = shell.seasons.find(s => s.season === guide.season)!.episodeCount === guide.episode
    expect(Boolean(visible.understandingCheck)).toBe(final)
    for (const question of visible.understandingCheck?.questions ?? []) {
      const topic = visible.confusionNodes.find(n => n.id === question.topicId)
      expect(topic?.unlockedAt).toMatchObject({ season: guide.season })
      if (question.kind === "observation") {
        expect(question.options.some(o => o.id === question.correctId)).toBe(true)
      }
    }
  })
})
