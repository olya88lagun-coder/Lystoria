import { existsSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { runAi } from "./ai/gateway"
import { isUnlocked } from "./bookmark"
import { isGuestFreeWorld } from "./guest-access"
import { episodeAt } from "./free-series-cast"
import { canReadMediaPath } from "./media-access"
import { normalizeBookmarkForWork } from "./progress-server"
import { getSeriesShell } from "./series-shell"
import { cases } from "./sherlock-scenes"
import { buildWorldPayload } from "./world-payload"

describe("Public guides in the shared series workspace", () => {
  for (const id of ["dark", "sherlock"]) {
    it(id + " uses real season boundaries and linked, illustrated scenes", () => {
      const shell = getSeriesShell(id)!
      expect(shell.skinClass).toBe(getSeriesShell("severance")!.skinClass)
      expect(isGuestFreeWorld(id)).toBe(true)
      expect(shell.seasons.map(s => s.episodeCount)).toEqual(id === "dark" ? [10,8,8] : [3,3,3,3])
      const images = new Set([shell.heroFallbackSrc])
      let n = 0
      for (const season of shell.seasons) {
        const chapter = shell.about.seasons!.find(s => s.season === season.season)!
        for (const art of [chapter.still!, ...chapter.images]) {
          expect(art.alt.length).toBeGreaterThan(6)
          images.add(art.imageSrc)
        }
        for (let e = 1; e <= season.episodeCount; e++) {
          const bm = episodeAt([season.season, e])
          expect(normalizeBookmarkForWork(id, bm)).toEqual(bm)
          const data = buildWorldPayload(id, bm, {})
          expect(data.depth).toBe(false)
          expect(data.world).toBeNull()
          const world = data.guideWorld!
          n++
          expect(world.episodeGuides).toHaveLength(n)
          expect(world.timeline).toHaveLength(n)
          expect(world.confusionNodes).toHaveLength(n)
          const people = world.characters.map(c => c.id)
          const places = world.places.map(p => p.id)
          const event = world.timeline[n - 1]
          for (const person of event.characterIds!) expect(people).toContain(person)
          for (const place of event.placeIds!) expect(places).toContain(place)
          for (const item of [...world.timeline, ...world.characters, ...world.places, ...world.relations, ...world.confusionNodes]) {
            expect(isUnlocked(item.unlockedAt, bm)).toBe(true)
          }
          for (const rel of world.relations) expect(people).toEqual(expect.arrayContaining([rel.from, rel.to]))
          world.characters.forEach(p => images.add(p.portrait?.imageSrc))
          world.places.forEach(p => images.add(p.imageSrc))
          images.add(world.confusionNodes[n-1].imageSrc)
          if (e !== season.episodeCount) expect(world.understandingCheck).toBeUndefined()
          else {
            const quiz = world.understandingCheck!
            expect(quiz.questions.map(q => q.kind)).toEqual(["observation","observation","reflection"])
            for (const q of quiz.questions) {
              expect(world.confusionNodes.some(t => t.id === q.topicId && t.unlockedAt.kind === "episode" && t.unlockedAt.season === season.season)).toBe(true)
              expect(q.options.every(o => o.feedback.length > 15)).toBe(true)
              if (q.kind === "observation") expect(q.options.map(o => o.id)).toContain(q.correctId)
            }
          }
        }
      }
      for (const path of images) {
        expect(path).toBeTruthy()
        expect(existsSync("content/media" + path), path).toBe(true)
        expect(canReadMediaPath(path!.slice(1).split("/"), {}).ok).toBe(true)
      }
    })
  }

  it("rejects invalid numbers, including interludes entered as a fourth episode", () => {
    for (const [s,e] of [[1,4],[2,4],[3,4],[4,4],[0,1],[5,1],[1,1.5],[1,-1]]) {
      const bm = episodeAt([s,e])
      expect(normalizeBookmarkForWork("sherlock", bm)).toBeNull()
      expect(buildWorldPayload("sherlock", bm, {}).guideWorld?.timeline).toEqual([])
    }
    expect(buildWorldPayload("friends", episodeAt(1), {}).guideWorld).toBeUndefined()
  })

  it("keeps future case names and solutions off the wire and resolves scene questions locally", async () => {
    for (const [i, scene] of cases.entries()) {
      const bookmark = episodeAt([scene.season, scene.episode])
      const payload = buildWorldPayload("sherlock", bookmark, {})
      for (const next of cases.slice(i+1)) {
        expect(JSON.stringify(payload)).not.toContain(next.reading)
        expect(JSON.stringify(payload)).not.toContain(next.label)
      }
      const answer = await runAi({ workId: "sherlock", bookmark, feature: "companion", message: scene.question,
        discussionTarget: { kind: "scene", id: scene.season + "-" + scene.episode }, preparedOnly: true })
      expect(answer.reply).toContain(scene.reading)
    }
  })
})
