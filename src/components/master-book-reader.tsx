"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import type { EducationGate } from "@/lib/classic-education"
import type { Bookmark, Work } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { MoonChapter, MoonThought, MoonTrail, chapterLabel, chapterOf } from "./master-book-path"
import { MoonPictures } from "./master-book-pictures"
import { BookUnderstandingCheck } from "./book-understanding-check"
import { openReadingView as open } from "./reading-screens"
import { WorkCompanion } from "./work-companion"

const author = getAuthorForWork("master-and-margarita")!
const portrait = `/brand/authors/${author.id}.webp`
const latest = <T extends EducationGate>(items: T[]) => [...items].sort((a, b) =>
  (b.requiresFinished ? Infinity : chapterOf(b.unlockedAt)) - (a.requiresFinished ? Infinity : chapterOf(a.unlockedAt)))

function Words({ data, item }: { data: WorldClientPayload; item?: string }) {
  const [query, setQuery] = useState("")
  const normalize = (text: string) => text.toLowerCase().replace(/ё/g, "е")
  const entries = latest(data.education?.glossary ?? []).filter(w =>
    normalize(`${w.term} ${w.meaning} ${w.context ?? ""}`).includes(normalize(query.trim())))
  return <>
    <h2>Словарь</h2>
    <input type="search" aria-label="Поиск в словаре" placeholder="Слово или значение…" value={query}
      onChange={e => setQuery(e.target.value)} />
    {!entries.length && <p role="status">В открытой части словаря ничего не нашлось.</p>}
    {entries.sort((a, b) => Number(b.id === item) - Number(a.id === item)).map(w =>
      <details className="moon-fold" key={w.id} open={item === w.id}>
        <summary>{w.term}</summary><p>{w.meaning}</p><p>{w.context}</p>
        {w.whyItMatters && <p>{w.whyItMatters}</p>}
        {w.source && <a className="moon-link" href={w.source.url} target="_blank" rel="noreferrer">{w.source.label}</a>}
      </details>)}
  </>
}

export function MoonReader({ tool, data, work, bookmark, item }: {
  tool: string; data: WorldClientPayload; work: Work; bookmark: Bookmark; item?: string
}) {
  const { addNote, state } = useStore()
  const { education, unlocked, world } = data
  const chapter = chapterOf(bookmark)
  if (!education || !world) return null
  if (tool === "history") return <div className="moon-chapter">
    <img className="moon-author" src={mediaUrl(portrait)} alt={author.name} />
    <div className="moon-copy">
      <p className="moon-kicker">История создания</p><h2>Две части и эпилог</h2>
      {education.creationStory.map(entry => <div key={entry.id}><h3>{entry.title}</h3><p>{entry.body}</p></div>)}
      <div className="moon-inline">
        <Link className="moon-link" href={`/catalog/books/authors/${author.id}`}>О Булгакове <ArrowRight size={16} /></Link>
        <a className="moon-link" target="_blank" rel="noreferrer" href="https://m-bulgakov.ru/sochineniya/master-i-margarita-okonchatelnaya-redakciya">Текст романа <ArrowUpRight size={15} /></a>
      </div>
    </div>
  </div>
  if (!chapter) return <button className="moon-action" onClick={() => open("path")}>Указать прочитанную главу</button>
  if (tool === "companion") {
    const [kind, id] = item?.split(":") ?? []
    return <section id="master-panel-discuss"><WorkCompanion work={work} bookmark={bookmark}
      discussionTarget={id && (kind === "scene" || kind === "place" || kind === "character") ? { kind, id } : null}
      onClearSubject={() => open("companion")} /></section>
  }
  if (tool === "cast" || tool === "atlas" || tool === "gallery")
    return <MoonPictures data={data} bookmark={bookmark} tool={tool} item={item} />
  if (tool === "words") return <Words data={data} item={item} />
  if (tool === "form") return <>
    <h2>Ход романа</h2>
    {unlocked.timeline.map(event => <button key={event.id} className="moon-row"
      onClick={() => open("confusion", String(chapterOf(event.unlockedAt)))}>
      <small>{chapterLabel(chapterOf(event.unlockedAt))}</small>{event.label}<ArrowUpRight size={17} />
    </button>)}
  </>
  if (tool === "context") return <>
    <h2>Время Булгакова</h2>
    {latest(education.eraGuide).map(era => <article className="moon-era" key={era.id}>
      {era.placeId && <button onClick={() => open("atlas", era.placeId)} aria-label="Показать на карте">
        <img src={mediaUrl(unlocked.places.find(p => p.id === era.placeId)?.imageSrc)} alt="" /></button>}
      <div><h3>{era.title}</h3><p>{era.body}</p>
        {era.source && <a className="moon-link" href={era.source.url} target="_blank" rel="noreferrer">{era.source.label}</a>}
      </div>
    </article>)}
    <Words data={data} />
  </>
  const { scenes = [], parallels = [], debates = [] } = education.study ?? {}
  if (tool === "scenes") {
    const scene = scenes.find(s => s.id === item)
    const pages = data.masterFocus ?? []
    const current = pages.find(p => p.chapter === scene?.chapter || `chapter-${p.chapter}` === item) ?? pages.at(-1)
    return <>
      {pages.length > 1 && <details className="moon-fold moon-scenes" open={!item && pages.length <= 6}>
        <summary>Сцены по главам · {pages.length}</summary>
        <div className="moon-cards">{[...pages].reverse().map(page => {
          const study = scenes.find(s => s.chapter === page.chapter)
          return <button key={page.chapter} aria-pressed={current === page}
            onClick={() => open("scenes", study?.id ?? `chapter-${page.chapter}`)}>
            <img src={mediaUrl(study?.imageSrc ?? page.image?.src)} alt="" loading="lazy" />
            <small>{chapterLabel(page.chapter)}</small>{study?.title ?? page.title}
          </button>
        })}</div>
      </details>}
      {current && <MoonChapter chapter={current.chapter} data={data} full />}
    </>
  }
  if (tool === "parallels" && parallels.length) {
    const sorted = [...parallels].sort((a, b) => Math.max(b.a.chapter, b.b.chapter) - Math.max(a.a.chapter, a.b.chapter))
    const current = sorted.find(p => p.id === item) ?? sorted[0]
    return <>
      <p className="moon-kicker">Два разговора · Параллели</p><h2>{current.title}</h2>
      <div className="moon-pair">{[current.a, current.b].map(side => {
        if (side.locked) return null
        const focus = data.masterFocus?.[side.chapter - 1]
        const prompt = data.chapterGuides[side.chapter - 1]?.hint
        const reply = prompt && state.notes.find(note => note.workId === work.id && !note.deletedAt &&
          chapterOf(note.bookmark) === side.chapter && note.text.startsWith(`${prompt}\n\n`))
        const image = scenes.find(s => s.chapter === side.chapter)?.imageSrc ??
          unlocked.characters.find(c => c.id === focus?.people[0])?.portrait?.imageSrc
        return <article key={side.label}>
          {image && <img src={mediaUrl(image)} alt="" />}<h3>{side.label}</h3><p>{side.observation}</p>
          {reply && <details className="moon-fold"><summary>Моя запись к этой главе</summary>
            <p>{reply.text.slice(prompt.length + 2)}</p></details>}
          <div className="moon-inline">
            <button className="moon-link" onClick={() => open("confusion", String(side.chapter))}>
              {chapterLabel(side.chapter)} <ArrowUpRight size={16} /></button>
            <a className="moon-link" target="_blank" rel="noreferrer" href={side.source.url}>К тексту <ArrowUpRight size={15} /></a>
          </div>
        </article>
      })}</div>
      <MoonThought chapter={chapter} question={current.question} />
      {sorted.map(pair => <button key={pair.id} className="moon-row" aria-pressed={pair === current}
        onClick={() => open("parallels", pair.id)}>{pair.title}<ArrowUpRight size={17} /></button>)}
    </>
  }
  if (tool === "voices" && debates.length) {
    const sorted = latest(debates)
    const debate = sorted.find(d => d.id === item) ?? sorted[0]
    return <>
      <p className="moon-kicker">Спор голосов</p><h2>{debate.question}</h2>
      <div className="moon-pair">{debate.positions.map(position => <article key={position.label}>
        <h3>{position.label}</h3><p>{position.argument}</p>
      </article>)}</div>
      <a className="moon-link" target="_blank" rel="noreferrer" href={debate.source.url}>{debate.source.label} <ArrowUpRight size={16} /></a>
      <MoonThought question={debate.prompt} chapter={chapter} />
      {sorted.map(d => <button key={d.id} className="moon-row" aria-pressed={d === debate}
        onClick={() => open("voices", d.id)}>{d.question}<ArrowUpRight size={17} /></button>)}
    </>
  }
  if (tool === "quiz" && world.understandingCheck) return <BookUnderstandingCheck workTitle="Мастера и Маргариты"
    boundaryLabel="После эпилога" savedBoundary="эпилоге" questions={world.understandingCheck.questions}
    onOpenNotes={() => open("diary")} onReview={id => open("confusion", id)}
    onSave={text => addNote(work.id, bookmark, text)} />
  if (tool === "practice" && education.activities.length) return <>
    <h2>Попробовать самому</h2>
    {latest(education.activities).map((activity, i) => <details key={activity.id} open={!i} className="moon-fold">
      <summary>{activity.title}</summary><MoonThought chapter={chapter} question={activity.prompt} />
      {activity.hint && <p>{activity.hint}</p>}
    </details>)}
  </>
  const topic = unlocked.confusionNodes.find(t => t.id === item)
  const requested = item && /^\d+$/.test(item) ? Number(item) : 0
  const shown = requested && requested <= chapter ? requested : chapterOf(topic?.unlockedAt) || chapter
  return <>
    <MoonChapter data={data} chapter={shown} full />
    {unlocked.confusionNodes.map(node => <details className="moon-fold" key={node.id} open={node.id === item}>
      <summary>{node.title}</summary>
      <p>{node.summary}</p>
      {node.discussionQuestion && <p><em>{node.discussionQuestion}</em></p>}
    </details>)}
    <MoonTrail data={data} />
  </>
}
