import { existsSync } from "node:fs"
import { join } from "node:path"
import { expect, it } from "vitest"
import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { isGuestFreeWorld } from "./guest-access"
import { getWork } from "./works"

import { harryWorld, harryPlaces, harryEvents } from './harry-potter-content'
import { canOpenHarryAnalysis, harryCompletedBookmark } from './harry-potter-workspace'
import { harryQuiz } from './harry-potter-quiz'
import { quizSummary, quizRecord } from './inception-quiz'
import { resolveDiscussionTarget } from './discussion-target'

it('requires explicit completion and resolves all scene subjects',()=>{
  expect(canOpenHarryAnalysis({kind:'timecode',seconds:30000,label:'На 8 ч 20 мин'})).toBe(false)
  expect(canOpenHarryAnalysis(harryCompletedBookmark())).toBe(true)
  for(const q of harryQuiz) expect(resolveDiscussionTarget(harryWorld,harryCompletedBookmark(),{kind:'scene',id:q.topicId})?.facts).toBeTruthy()
  expect(resolveDiscussionTarget(harryWorld,harryCompletedBookmark(),{kind:'character',id:'snape'})?.prompts).toContain('Почему троица ошибается в Снейпе?')
  const ids=new Set(harryWorld.characters.map(c=>c.id))
  for(const r of harryWorld.relations) expect(ids.has(r.from)&&ids.has(r.to)).toBe(true)
})
it('separates observation from interpretation and writes only a complete result',()=>{
  expect(quizRecord({},harryQuiz)).toBeNull()
  const answers=Object.fromEntries(harryQuiz.map(q=>[q.id,q.kind==='observation'?q.correctId:q.options[0].id]))
  expect(quizSummary(answers,harryQuiz)).toMatchObject({complete:true,observationsMatched:4,reflectionsAnswered:2})
  expect(quizRecord(answers,harryQuiz,'Философский камень')).toContain('Личные трактовки не оцениваются')
  expect(quizRecord(answers,harryQuiz,'Философский камень')).not.toContain('Кобб')
})

it("keeps the complete illustrated film discoverable and free", () => {
  const work = getWork("harry-potter-film")!
  expect(work.durationMinutes).toBe(152)
  expect(isGuestFreeWorld(work.id)).toBe(true)
  expect(existsSync(join(process.cwd(), "content/media", work.coverSrc!))).toBe(true)
  const entries = catalogEntries()
  for (const filters of [{ readyWorld: true }, { level: "world" as const }, { readyWorld: true, level: "world" as const }]) {
    const hits = filterCatalog(entries, { ...filters, kind: "film", query: "Гарри Поттер" })
    const entry = hits.find(e => e.workId === work.id)!
    expect(entry).toBeDefined()
    expect(catalogReadinessLabel(entry)).toBe("Мир создан")
    expect(entry).toMatchObject({ freeMaterials: true, coverage: "Первый фильм · 20 героев, 5 мест, 10 сцен и 6 вопросов после полного просмотра" })
    expect(entry.materials).toContain("Проверка понимания")
    expect(entry.materials).toContain("Места и события")
  }
})

it("connects ten scenes and five locations to the first film", () => {
  expect(harryWorld.characters).toHaveLength(20)
  expect(harryPlaces).toHaveLength(5)
  expect(new Set(harryEvents.map(e => e.id)).size).toBe(10)
  for (const event of harryEvents) {
    expect(harryPlaces.some(p => p.id === event.placeId)).toBe(true)
    for (const id of event.characterIds) expect(harryWorld.characters.some(c => c.id === id)).toBe(true)
  }
  for (const place of harryPlaces) expect(harryEvents.some(e => e.id === place.topicId)).toBe(true)
  for (const c of harryWorld.characters) expect(existsSync(join(process.cwd(), "content/media/portraits/harry-potter-film", c.id + ".webp"))).toBe(true)
  const positions = harryQuiz.filter(q => q.kind === "observation").map(q => q.options.findIndex(o => o.id === q.correctId))
  expect(new Set(positions)).toEqual(new Set([0, 1, 2]))
})
