import { expect, it } from 'vitest'
import { harryWorld } from './harry-potter-content'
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
