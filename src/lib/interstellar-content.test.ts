import { expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { interstellarWorld, interstellarClocks } from './interstellar-content'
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
  expect(interstellarClocks.map(p=>p.id)).toEqual(['departure','miller','messages','tesseract','reunion'])
})
it('ships all14 supplied assets with exact manifest hashes',()=>{
  const manifest=JSON.parse(readFileSync(join(process.cwd(),'docs/art/2026-12-05-interstellar-art-manifest.json'),'utf8'))
  expect(manifest.assets).toHaveLength(14)
  for(const a of manifest.assets) {
    const p=join(process.cwd(),a.output)
    expect(existsSync(p),a.id).toBe(true)
    expect(createHash('sha256').update(readFileSync(p)).digest('hex')).toBe(a.sha256)
  }
  for(const c of interstellarWorld.characters.filter(c=>c.portrait)) expect(existsSync(join(process.cwd(),'content/media',c.portrait!.imageSrc!))).toBe(true)
})
