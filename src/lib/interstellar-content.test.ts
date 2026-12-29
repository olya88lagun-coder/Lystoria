import { expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { catalogEntries, catalogReadinessLabel } from './catalog'
import { filterCatalog } from './catalog-search'
import { isGuestFreeWorld } from './guest-access'
import { interstellarWorld, interstellarClocks, interstellarPlaces } from './interstellar-content'
import { canOpenInterstellarAnalysis, interstellarCompletedBookmark } from './interstellar-workspace'
import { interstellarQuiz } from './interstellar-quiz'
import { quizSummary, quizRecord } from './inception-quiz'
import { resolveDiscussionTarget } from './discussion-target'
import { isUnlocked } from './bookmark'

it('requires explicit full viewing and resolves every scene and character',()=>{
  const full=interstellarCompletedBookmark()
  expect(canOpenInterstellarAnalysis(full)).toBe(true)
  for(const b of [{...full,label:'На 8 ч 0 мин',seconds:28800},{...full,seconds:0}]) {
    expect(canOpenInterstellarAnalysis(b)).toBe(false)
    expect(isUnlocked(full,b)).toBe(false)
  }
  for(const node of interstellarWorld.confusionNodes) expect(resolveDiscussionTarget(interstellarWorld,full,{kind:'scene',id:node.id})?.facts).toBe(node.summary)
  for(const c of interstellarWorld.characters) expect(resolveDiscussionTarget(interstellarWorld,full,{kind:'character',id:c.id})?.label).toBe(c.name)
  const ids=new Set(interstellarWorld.characters.map(c=>c.id))
  for(const r of interstellarWorld.relations) expect(ids.has(r.from)&&ids.has(r.to)).toBe(true)
  expect(resolveDiscussionTarget(interstellarWorld,full,{kind:'character',id:'murph'})?.prompts).toContain('Что Купер передаёт Мёрф через часы?')
})
it('keeps interpretations ungraded and records all completed answers',()=>{
  expect(quizRecord({},interstellarQuiz)).toBeNull()
  const answers=Object.fromEntries(interstellarQuiz.map(q=>[q.id,q.kind==='observation'?q.correctId:q.options[0].id]))
  expect(quizSummary(answers,interstellarQuiz)).toMatchObject({complete:true,observationsMatched:4,reflectionsAnswered:2})
  const record=quizRecord(answers,interstellarQuiz,'Интерстеллар')!
  expect(record).toContain('Личные трактовки не оцениваются')
  for(const q of interstellarQuiz) {expect(record).toContain(q.title);expect(interstellarWorld.confusionNodes.some(n=>n.id===q.topicId)).toBe(true)}
  expect(interstellarClocks.map(p=>p.id)).toEqual(['departure','miller','messages','mann','slingshot','tesseract','reunion'])
})
it('ships all 14 supplied assets with exact manifest hashes',()=>{
  const manifest=JSON.parse(readFileSync(join(process.cwd(),'docs/art/2026-12-05-interstellar-art-manifest.json'),'utf8'))
  expect(manifest.assets).toHaveLength(14)
  for(const a of manifest.assets) {
    const p=join(process.cwd(),a.output)
    expect(existsSync(p),a.id).toBe(true)
    expect(createHash('sha256').update(readFileSync(p)).digest('hex')).toBe(a.sha256)
  }
  for(const c of interstellarWorld.characters.filter(c=>c.portrait)) expect(existsSync(join(process.cwd(),'content/media',c.portrait!.imageSrc!))).toBe(true)
})

it('publishes the illustrated film under both filters and keeps it free', () => {
  const entries = catalogEntries()
  for (const filters of [{ readyWorld: true }, { level: 'world' as const }]) {
    const hits = filterCatalog(entries, { ...filters, kind: 'film', query: 'Интерстеллар' })
    expect(hits).toHaveLength(1)
    expect(catalogReadinessLabel(hits[0])).toBe('Мир создан')
    expect(hits[0]).toMatchObject({ workId: 'interstellar', freeMaterials: true, coverage: '8 портретов · 5 мест · 8 разборов и 6 вопросов после просмотра' })
  }
  expect(isGuestFreeWorld('interstellar')).toBe(true)
})

it('connects every clock, place, person and quiz answer to the film', () => {
  const world = interstellarWorld
  const full = interstellarCompletedBookmark()
  const topics = new Set(world.confusionNodes.map(node => node.id))
  const places = new Set(world.places.map(p => p.id))
  const characters = new Set(world.characters.map(c => c.id))
  expect(topics.size).toBe(8)
  expect(places.size).toBe(5)
  expect(characters.size).toBe(11)
  for (const point of interstellarClocks) {
    expect(topics.has(point.topicId)).toBe(true)
    if (point.placeId) expect(places.has(point.placeId)).toBe(true)
  }
  for (const place of interstellarPlaces) {
    expect(topics.has(place.topicId)).toBe(true)
    expect(resolveDiscussionTarget(world, full, { kind: 'place', id: place.id })?.prompts.length).toBeGreaterThan(1)
  }
  for (const id of characters) {
    expect(resolveDiscussionTarget(world, full, { kind: 'character', id })?.prompts.length).toBeGreaterThan(1)
  }
  for (const event of world.timeline) {
    for (const id of event.characterIds ?? []) expect(characters.has(id)).toBe(true)
    for (const id of event.placeIds ?? []) expect(places.has(id)).toBe(true)
  }
  for (const node of world.confusionNodes) {
    expect(node.imageSrc).toMatch(/^\/places\/interstellar\//)
    expect(existsSync(join(process.cwd(), 'content/media', node.imageSrc!))).toBe(true)
  }
  for (const q of interstellarQuiz) {
    expect(q.options).toHaveLength(3)
    expect(q.options.every(o => o.feedback.length > 0)).toBe(true)
    if (q.kind === 'reflection') expect(q).not.toHaveProperty('correctId')
    else expect(q.options.map(o => o.id)).toContain(q.correctId)
  }
})
