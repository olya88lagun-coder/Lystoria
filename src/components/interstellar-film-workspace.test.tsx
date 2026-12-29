import { expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { InterstellarFilmWorkspace } from './interstellar-film-workspace'
import { getWork } from '@/lib/works'
import { interstellarCompletedBookmark } from '@/lib/interstellar-workspace'
import type { WorkProgress } from '@/lib/types'

const state=vi.hoisted(()=>({ready:true,progress:{workId:'interstellar',status:'want',bookmark:{kind:'timecode',seconds:0,label:'Начало'}} as WorkProgress}))
vi.mock('@/lib/store',()=>({useStore:()=>({ready:state.ready,getProgress:()=>state.progress,state:{progress:{[state.progress.workId]:state.progress},notes:[],chats:[]},patchProgress:vi.fn(),addNote:vi.fn()})}))
vi.mock('@/lib/work-world-context',()=>({useWorkWorld:()=>({ready:true,payload:null})}))
const render=(tab?:string)=>renderToStaticMarkup(<InterstellarFilmWorkspace work={getWork('interstellar')!} initialTab={tab} />)

it('does not expose full-view art, answers or time map through legacy links',()=>{
  state.progress={workId:'interstellar',status:'finished',bookmark:{kind:'timecode',seconds:28800,label:'На 8 ч 0 мин'}}
  for(const tab of [undefined,'cast','atlas','companion','confusion','quiz']) {
    const html=render(tab)
    expect(html).not.toContain('/api/media/portraits/interstellar/')
    expect(html).not.toContain('/api/media/places/interstellar/miller.webp')
    expect(html).not.toMatch(/квантовые данные|тессеракт|секундной стрелки|планета Манна|interstellar-2014.pdf|Бесплатный путеводитель/i)
    expect(html).not.toContain('id="time-map-detail"')
  }
})
it('renders time comparison, all portraits and age distinction after completion',()=>{
  state.progress={workId:'interstellar',status:'finished',bookmark:interstellarCompletedBookmark()}
  expect(render('atlas')).toContain('Сколько времени прошло для каждого?')
  expect(render('atlas')).toContain('23 года, 4 месяца и 8 дней')
  expect(render('cast')).toContain('/api/media/portraits/interstellar/murph-young.webp')
  expect(render('cast')).toContain('Другие участники истории')
  expect(render('cast')).not.toContain('/portraits/interstellar/tom.webp')
  expect(render('quiz')).toContain('Почему Ромилли постарел сильнее Купера и Амелии?')
  expect(render('confusion')).toContain('Почему Ромилли ждал больше 23 лет?')
  expect(render('atlas')).toContain('Открыть разбор сцены')
  expect(render('cast').match(/Обсудить · /g)).toHaveLength(24)
  expect(render('guide')).toContain('8 портретов, 5 мест, 8 разборов')
  expect(render('guide')).toContain('interstellar-2014.pdf')
  expect(render('diary')).toContain('Что хочется сохранить')
})
it('waits for local progress before mounting the editor',()=>{
  state.ready=false
  expect(render('bookmark')).not.toContain('<select')
  state.ready=true
  state.progress={workId:'interstellar',status:'in_progress',bookmark:{kind:'timecode',seconds:5100,label:'На 1 ч 25 мин'}}
  expect(render('bookmark')).toContain('value="25"')
})
