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
import { SoulsChapter, SoulsThought, SoulsTrail, chapterLabel, chapterOf } from "./souls-path"
import { SoulsPictures } from "./souls-pictures"
import { BookUnderstandingCheck } from "./book-understanding-check"
import { openReadingView as open } from "./reading-screens"
import { WorkCompanion } from "./work-companion"

const author = getAuthorForWork("dead-souls")!
const portrait = `/brand/authors/${author.id}.webp`
const station = "/places/dead-souls/header.webp"
const latest = <T extends EducationGate>(items: T[]) => [...items].sort((a, b) =>
  (b.requiresFinished ? Infinity : chapterOf(b.unlockedAt)) - (a.requiresFinished ? Infinity : chapterOf(a.unlockedAt)))

export function SoulsWorld({ data }: { data: WorldClientPayload }) {
  const { unlocked, education } = data
  const focus = data.soulsFocus?.at(-1)
  const cast = unlocked.characters
  const places = unlocked.places
  const hero = cast.find(c => c.id === focus?.people[0])
  const scene = education?.study?.scenes.at(-1)
  const other = cast.find(c => c.id === "manilov" && c !== hero) ?? cast.find(c => c !== hero)
  const place = places.find(p => p.id === focus?.place) ?? places.at(-1)
  const used = new Set<string>()
  const pick = (...sources: (string | undefined)[]) => {
    const src = sources.find(item => item && !used.has(item)) ?? sources.find(Boolean)
    if (src) used.add(src)
    return src
  }
  const images = [
    ["scenes", "Взгляд рассказчика", pick(focus?.image?.src, scene?.imageSrc, place?.imageSrc)],
    ["cast", "Лица поэмы", pick(hero?.portrait?.imageSrc)],
    ["atlas", "Атлас дороги", pick(place?.imageSrc, places.find(item => item.imageSrc !== place?.imageSrc)?.imageSrc)],
    ["parallels", "Два дома", education?.study?.parallels.length ? pick(other?.portrait?.imageSrc) : undefined],
    ["voices", "Смех и жалость", education?.study?.debates.length ? pick(cast.find(c => c.id === "chichikov")?.portrait?.imageSrc, cast.at(-1)?.portrait?.imageSrc) : undefined],
    ["context", "Время Гоголя", education?.glossary.length || education?.eraGuide.length ? pick(places[1]?.imageSrc, station) : undefined],
    ["history", "История создания", pick(portrait)],
    ["gallery", "Картинная галерея", focus ? pick(station, scene?.imageSrc) : undefined],
  ] as const
  const research = new Set(["parallels", "voices", "context", "history"])
  return <>
    <p className="souls-kicker">{focus ? chapterLabel(focus.chapter) : "До первой главы"}</p>
    <h2>Мир книги</h2>
    {!focus && <p>Герои, места и разборы появятся после первой главы.</p>}
    <div className="book-materials" role="group" aria-label="Разборы и исследования">
      {focus && images.map(([id, title, src]) => src && research.has(id) &&
        <button className="souls-link" key={id} onClick={() => open(id)}>{title}</button>)}
      {focus && <>
        <button className="souls-link" onClick={() => open("confusion")}>Разбор главы</button>
        <button className="souls-link" onClick={() => open("form")}>Ход поэмы</button>
        {!!education?.glossary.length && <button className="souls-link" onClick={() => open("words")}>Словарь</button>}
        {!!education?.activities.length && <button className="souls-link" onClick={() => open("practice")}>Попробовать самому</button>}
        {data.world?.understandingCheck && <button className="souls-link" onClick={() => open("quiz")}>Вспомнить поэму</button>}
        <button className="souls-link" onClick={() => open("companion")}>Обсудить с лисом <ArrowUpRight size={16} /></button>
      </>}
    </div>
    <div className="souls-shelves">
      {!focus && <button onClick={() => open("path")}><img src={mediaUrl(station)} alt="" /><span>Выбрать главу <ArrowRight /></span></button>}
      {focus && images.map(([id, title, src]) => src && !research.has(id) && <button key={id} onClick={() => open(id)}>
        <img src={mediaUrl(src)} alt="" loading="lazy" /><span>{title} <ArrowUpRight size={20} /></span>
      </button>)}
    </div>
  </>
}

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
      <details className="souls-fold" key={w.id} open={item === w.id}>
        <summary>{w.term}</summary><p>{w.meaning}</p><p>{w.context}</p>
        {w.whyItMatters && <p>{w.whyItMatters}</p>}
        {w.source && <a className="souls-link" href={w.source.url} target="_blank" rel="noreferrer">{w.source.label}</a>}
      </details>)}
  </>
}

export function SoulsReader({ tool, data, work, bookmark, item }: {
  tool: string; data: WorldClientPayload; work: Work; bookmark: Bookmark; item?: string
}) {
  const { addNote, state } = useStore()
  const { education, unlocked, world } = data
  const chapter = chapterOf(bookmark)
  if (!education || !world) return null
  if (tool === "history") return <div className="souls-chapter">
    <img className="souls-author" src={mediaUrl(portrait)} alt={author.name} />
    <div className="souls-copy">
      <p className="souls-kicker">История создания</p><h2>Первый том</h2>
      {education.creationStory.map(entry => <div key={entry.id}><h3>{entry.title}</h3><p>{entry.body}</p></div>)}
      <div className="souls-inline">
        <Link className="souls-link" href={`/catalog/books/authors/${author.id}`}>О Гоголе <ArrowRight size={16} /></Link>
        <a className="souls-link" target="_blank" rel="noreferrer" href="https://ru.wikisource.org/wiki/Мёртвые_души_(Гоголь)">Текст поэмы <ArrowUpRight size={15} /></a>
      </div>
    </div>
  </div>
  if (!chapter) return <button className="souls-action" onClick={() => open("path")}>Указать прочитанную главу</button>
  if (tool === "companion") {
    const [kind, id] = item?.split(":") ?? []
    return <section id="master-panel-discuss"><WorkCompanion work={work} bookmark={bookmark}
      discussionTarget={id && (kind === "scene" || kind === "place" || kind === "character") ? { kind, id } : null}
      onClearSubject={() => open("companion")} /></section>
  }
  if (tool === "cast" || tool === "atlas" || tool === "gallery")
    return <SoulsPictures data={data} bookmark={bookmark} tool={tool} item={item} />
  if (tool === "words") return <Words data={data} item={item} />
  if (tool === "form") return <>
    <h2>Ход поэмы</h2>
    {unlocked.timeline.map(event => <button key={event.id} className="souls-row"
      onClick={() => open("confusion", String(chapterOf(event.unlockedAt)))}>
      <small>{chapterLabel(chapterOf(event.unlockedAt))}</small>{event.label}<ArrowUpRight size={17} />
    </button>)}
  </>
  if (tool === "context") return <>
    <h2>Время Гоголя</h2>
    {latest(education.eraGuide).map(era => <article className="souls-era" key={era.id}>
      {era.placeId && <button onClick={() => open("atlas", era.placeId)} aria-label="Показать на карте">
        <img src={mediaUrl(unlocked.places.find(p => p.id === era.placeId)?.imageSrc)} alt="" /></button>}
      <div><h3>{era.title}</h3><p>{era.body}</p>
        {era.source && <a className="souls-link" href={era.source.url} target="_blank" rel="noreferrer">{era.source.label}</a>}
      </div>
    </article>)}
    <Words data={data} />
  </>
  const { scenes = [], parallels = [], debates = [] } = education.study ?? {}
  if (tool === "scenes") {
    const current = scenes.find(s => s.id === item) ?? scenes.at(-1)
    return <>
      {current && <SoulsChapter chapter={current.chapter} data={data} full />}
      <h3>Открытые сцены · {scenes.length}</h3>
      <div className="souls-cards">{[...scenes].reverse().map(scene =>
        <button key={scene.id} aria-pressed={current === scene} onClick={() => open("scenes", scene.id)}>
          <img src={mediaUrl(scene.imageSrc)} alt="" loading="lazy" />
          <small>{chapterLabel(scene.chapter)}</small>{scene.title}
        </button>)}</div>
    </>
  }
  if (tool === "parallels" && parallels.length) {
    const sorted = [...parallels].sort((a, b) => Math.max(b.a.chapter, b.b.chapter) - Math.max(a.a.chapter, a.b.chapter))
    const current = sorted.find(p => p.id === item) ?? sorted[0]
    return <>
      <p className="souls-kicker">Два разговора · Параллели</p><h2>{current.title}</h2>
      <div className="souls-pair">{[current.a, current.b].map(side => {
        if (side.locked) return null
        const focus = data.soulsFocus?.findLast(page => page.chapter === side.chapter)
        const prompt = data.chapterGuides[side.chapter - 1]?.hint
        const reply = prompt && state.notes.find(note => note.workId === work.id && !note.deletedAt &&
          chapterOf(note.bookmark) === side.chapter && note.text.startsWith(`${prompt}\n\n`))
        const image = scenes.find(s => s.chapter === side.chapter)?.imageSrc ??
          unlocked.characters.find(c => c.id === focus?.people[0])?.portrait?.imageSrc
        return <article key={side.label}>
          {image && <img src={mediaUrl(image)} alt="" />}<h3>{side.label}</h3><p>{side.observation}</p>
          {reply && <details className="souls-fold"><summary>Моя запись к этой главе</summary>
            <p>{reply.text.slice(prompt.length + 2)}</p></details>}
          <div className="souls-inline">
            <button className="souls-link" onClick={() => open("confusion", String(side.chapter))}>
              {chapterLabel(side.chapter)} <ArrowUpRight size={16} /></button>
            <a className="souls-link" target="_blank" rel="noreferrer" href={side.source.url}>К тексту <ArrowUpRight size={15} /></a>
          </div>
        </article>
      })}</div>
      <SoulsThought chapter={chapter} question={current.question} />
      {sorted.map(pair => <button key={pair.id} className="souls-row" aria-pressed={pair === current}
        onClick={() => open("parallels", pair.id)}>{pair.title}<ArrowUpRight size={17} /></button>)}
    </>
  }
  if (tool === "voices" && debates.length) {
    const sorted = latest(debates)
    const debate = sorted.find(d => d.id === item) ?? sorted[0]
    return <>
      <p className="souls-kicker">Два прочтения</p><h2>{debate.question}</h2>
      <div className="souls-pair">{debate.positions.map(position => <article key={position.label}>
        <h3>{position.label}</h3><p>{position.argument}</p>
      </article>)}</div>
      <a className="souls-link" target="_blank" rel="noreferrer" href={debate.source.url}>{debate.source.label} <ArrowUpRight size={16} /></a>
      <SoulsThought question={debate.prompt} chapter={chapter} />
      {sorted.map(d => <button key={d.id} className="souls-row" aria-pressed={d === debate}
        onClick={() => open("voices", d.id)}>{d.question}<ArrowUpRight size={17} /></button>)}
    </>
  }
  if (tool === "quiz" && world.understandingCheck) return <BookUnderstandingCheck workTitle="Мёртвых душ"
    boundaryLabel="После одиннадцатой главы" savedBoundary="одиннадцатой главе" questions={world.understandingCheck.questions}
    onOpenNotes={() => open("diary")} onReview={id => open("confusion", id)}
    onSave={text => addNote(work.id, bookmark, text)} />
  if (tool === "practice" && education.activities.length) return <>
    <h2>Попробовать самому</h2>
    {latest(education.activities).map((activity, i) => <details key={activity.id} open={!i} className="souls-fold">
      <summary>{activity.title}</summary><SoulsThought chapter={chapter} question={activity.prompt} />
      {activity.hint && <p>{activity.hint}</p>}
    </details>)}
  </>
  const topic = unlocked.confusionNodes.find(t => t.id === item)
  const scene = data.soulsFocus?.find(page => page.id === item)
  const requested = item && /^\d+$/.test(item) ? Number(item) : 0
  const shown = scene?.chapter ?? (requested && requested <= chapter ? requested : chapterOf(topic?.unlockedAt) || chapter)
  return <>
    <SoulsChapter data={data} chapter={shown} sceneId={scene?.id} full />
    {unlocked.confusionNodes.map(node => <details className="souls-fold" key={node.id} open={node.id === item}>
      <summary>{node.title}</summary>
      <p>{node.summary}</p>
      {node.discussionQuestion && <p><em>{node.discussionQuestion}</em></p>}
    </details>)}
    <SoulsTrail data={data} />
  </>
}
