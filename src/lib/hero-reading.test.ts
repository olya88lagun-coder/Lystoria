import { existsSync } from "node:fs"
import { expect, it } from "vitest"
import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { catalogScope } from "./catalog-story"
import { guestFreeGrants } from "./guest-access"
import { heroChapters, heroId, heroMark, heroSource, heroPlaceArt } from "./hero-chapters"
import { buildWorldPayload } from "./world-payload"
import { normalizeBookmarkForWork } from "./progress-server"
import { lessonLabelFor } from "./notes"
import { runAi } from "./ai/gateway"
import { discussionMessages, resolveDiscussionTarget } from "./discussion-target"
import { normalizeAppState } from "./storage"

const open = (n: number) => buildWorldPayload(heroId, heroMark(n), guestFreeGrants())
it("lists the illustrated edition, author and hero search, and both readiness filters", () => {
  for (const filters of [{ readyWorld: true }, { level: "world" as const }]) {
    for (const query of ["Герой нашего времени", "Печорин", "Лермонтов"]) {
      const results = filterCatalog(catalogEntries(), { ...filters, kind: "book", query })
      const item = results.find(e => e.workId === heroId)!
      expect(catalogReadinessLabel(item)).toBe("Мир создан")
      expect(catalogScope(item)).toContain("25 остановок")
    }
  }
})

it("serves complete distinct scenes only through the named bookmark and handles rollback", () => {
  expect(lessonLabelFor(heroId)).toBe("К уроку · Предисловие")
  expect(heroChapters).toHaveLength(25)
  expect(new Set(heroChapters.map(p => heroSource(p.index))).size).toBe(25)
  expect(normalizeBookmarkForWork(heroId, heroMark(26))).toBeNull()
  const full = open(25)
  const data = full.heroEdition!
  expect(data.glossary).toHaveLength(20)
  expect(data.more).toHaveLength(8)
  expect(data.readings.filter(p => p.recall)).toHaveLength(23)
  expect(new Set(data.readings.map(p => p.perspective)).size).toBe(25)
  expect(data.check).toHaveLength(15)
  expect(full.unlocked.characters).toHaveLength(18)
  expect(full.unlocked.places).toHaveLength(7)
  expect(full.world!.relations).toHaveLength(33)
  for (const field of ["line", "title", "observation", "question", "task", "alt"] as const) {
    expect(new Set(data.readings.map(p => p[field])).size).toBe(25)
  }
  for (const p of data.readings) {
    expect(p.question.endsWith("?")).toBe(true)
    expect(p.task).not.toBe(p.alt)
    expect(p.task).not.toBe(p.question)
    expect(p.recall).toBeLessThan(p.chapter)
    expect(p.observation.length).toBeGreaterThan(50)
    const at = open(p.chapter)
    if (p.witness) expect(at.unlocked.characters.some(c => c.id === p.witness)).toBe(true)
    for (const edge of at.world!.relations) {
      expect([edge.from, edge.to].every(id => at.unlocked.characters.some(c => c.id === id))).toBe(true)
    }
    expect(at.heroEdition!.check.every(q => Number(q.topicId) <= p.chapter)).toBe(true)
    expect(at.heroEdition!.more.every(s => s.chapter <= p.chapter)).toBe(true)
    expect(at.heroEdition!.glossary.every(s => s.chapter <= p.chapter)).toBe(true)
    expect(p.speaker).toBeTruthy()
    expect(p.perspective).toBeTruthy()
    expect(!!at.heroEdition?.sequence).toBe(p.chapter === 25)
    expect(at.unlocked.timeline).toHaveLength(p.chapter)
    expect(at.heroEdition?.readings.at(-1)?.chapter).toBe(p.chapter)
    expect(at.unlocked.confusionNodes.at(-1)?.summary).toContain(p.line)
    expect(at.world!.chapterIllustrations).toHaveLength(p.chapter)
  }
  for (const q of data.check) {
    expect(q.options.filter(o => o.id === q.correctId)).toHaveLength(1)
    expect(q.options.every(o => o.feedback.trim())).toBe(true)
  }
  const files = [
    ...full.unlocked.characters.map(c => c.portrait!.imageSrc),
    ...full.unlocked.places.map(p => heroPlaceArt(p.id)),
    ...data.more.map(p => heroPlaceArt(p.key)),
    ...full.world!.chapterIllustrations!.map(p => p.src),
    ...["atlas","start","header"].map(heroPlaceArt),
    "/brand/covers/hero-of-our-time.webp", "/brand/authors/mikhail-lermontov.webp",
  ]
  expect(new Set(files).size).toBe(63)
  for (const path of files) expect(existsSync("content/media" + path), path).toBe(true)
  expect(JSON.stringify(open(23))).not.toMatch(/упал на мокрую траву|Вулич|погоня за Верой/i)
  expect(JSON.stringify(open(7))).not.toContain("/vera.webp")
  expect(JSON.stringify(open(3))).not.toContain("О смерти Печорина")
  expect(JSON.stringify(open(2))).not.toContain("/pechorin.webp")
  expect(open(0).world?.characters).toHaveLength(0)
  expect(open(0).heroEdition?.check).toHaveLength(0)
})

it("keeps the Fox, including restored scene messages, within the same reading position", async () => {
  const chapter = 6
  const bookmark = heroMark(chapter)
  const scene = open(chapter).heroEdition!.readings.at(-1)!
  expect(resolveDiscussionTarget(open(6).world, bookmark, {kind:"scene", id:"scene-6"})?.label).toBe(scene.title)
  const answer = await runAi({ feature: "companion", workId: heroId, bookmark, preparedOnly: true,
    discussionTarget: {kind:"scene", id:"scene-6"}, message:scene.question })
  expect(answer.reply).toContain(scene.line)
  expect(answer.reply).not.toMatch(/дуэл|Вулич|Вернер/)
  const entry = { id: "1", workId:heroId, bookmark, role:"assistant", content:answer.reply, discussionKey:"scene:scene-6" }
  const restored = normalizeAppState({ chats: [entry] }).chats
  expect(discussionMessages(restored,heroId,"companion",bookmark,entry.discussionKey)).toHaveLength(1)
  expect(discussionMessages(restored,heroId,"companion",heroMark(5),entry.discussionKey)).toHaveLength(0)
})
