"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { crimeChapterLabel, crimeParts, crimeSceneId } from "@/lib/crime-chapters"
import { BookWorld } from "./book-world"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import type { EducationGate } from "@/lib/classic-education"
import type { Bookmark, Work } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { CrimeChapter, CrimeThought, CrimeTrail, chapterLabel, chapterOf } from "./crime-path"
import { CrimePictures } from "./crime-pictures"
import { BookUnderstandingCheck } from "./book-understanding-check"
import { openReadingView as open } from "./reading-screens"
import { WorkCompanion } from "./work-companion"

const author = getAuthorForWork("crime-and-punishment")!
const portrait = `/brand/authors/${author.id}.webp`
const station = "/places/crime-and-punishment/header.webp"
const latest = <T extends EducationGate>(items: T[]) => [...items].sort((a, b) =>
  (b.requiresFinished ? Infinity : chapterOf(b.unlockedAt)) - (a.requiresFinished ? Infinity : chapterOf(a.unlockedAt)))

const lenses = [
  ["Герой", "Что он решается сказать вслух, а о чём спорит только с собой?"],
  ["Собеседник", "Какие слова он услышал? Что могло остаться за пределами разговора?"],
  ["Читатель", "Какой жест или взгляд меняет для вас смысл сказанного?"],
]

function BeforeReading() {
  const [lens, setLens] = useState(0)
  return <div className="crime-intro">
    <img src={mediaUrl(station)} alt="Петербург у канала" />
    <div>
      <p className="crime-kicker">Преступление и наказание</p>
      <h2>Мир книги</h2>
      <p>Укажите последнюю прочитанную главу. Герои, карта Петербурга и разборы сцен откроются до вашей закладки.</p>
      <div className="crime-inline">
        <button className="crime-action" onClick={() => open("path", "choose")}>Выбрать главу <ArrowRight size={17} /></button>
        <button className="crime-link" onClick={() => open("history")}>История создания <ArrowUpRight size={16} /></button>
      </div>
      <section>
        <h3>Три голоса</h3>
        <div role="group" aria-label="С чьей стороны посмотреть на разговор">
          {lenses.map(([name], i) => <button key={name} aria-pressed={lens === i}
            onClick={() => setLens(i)}>{name}</button>)}
        </div>
        <p aria-live="polite">{lenses[lens][1]}</p>
      </section>
    </div>
  </div>
}

export function CrimeWorld({ data }: { data: WorldClientPayload }) {
  const { unlocked, education } = data
  const focus = data.crimeFocus?.at(-1)
  if (!focus) return <BeforeReading />
  const hero = unlocked.characters.find(c => c.id === focus.people[0]) ?? unlocked.characters.at(-1)
  const place = unlocked.places.find(p => p.id === focus.place) ?? unlocked.places.at(-1)
  const portraitSrc = hero?.portrait?.imageSrc
  const scene = [focus.image?.src, place?.imageSrc, ...unlocked.places.map(p => p.imageSrc)]
    .find(src => src && src !== portraitSrc && src !== station)
  return <BookWorld title="Преступление и наказание" chapter={crimeChapterLabel(focus.chapter)}
    sceneTitle={focus.title} sceneDetail={data.crimeFocus?.some(p => p.views?.length) ? "Три голоса" : "По главам"} target={{ kind: "scene", id: crimeSceneId(focus.chapter) }}
    portrait={portraitSrc} map={station} mapLabel="Петербург" scene={scene} fallback={station}
    reading={[
      { id: "confusion", label: "Разбор главы" },
      { id: "form", label: "Ход романа" },
      { id: "parallels", label: "Два разговора", show: !!education?.study?.parallels.some(p => !p.a.locked && !p.b.locked) },
      { id: "voices", label: "Спор голосов", show: !!education?.study?.debates.length },
      { id: "practice", label: "Попробовать самому", show: !!education?.activities.length },
      { id: "quiz", label: "Вспомнить роман", show: !!data.world?.understandingCheck },
    ]}
    reference={[
      { id: "words", label: "Словарь", show: !!education?.glossary.length },
      { id: "context", label: "Время Достоевского", show: !!education?.eraGuide.length },
      { id: "history", label: "История создания" },
      { id: "gallery", label: "Картинная галерея" },
      { id: "source", label: "Текст романа", href: "https://ilibrary.ru/text/69/index.html" },
    ]} />
}

function CrimeScenes({ data, item }: { data: WorldClientPayload; item?: string }) {
  const pages = data.crimeFocus ?? []
  const legacy = data.education?.study?.scenes.find(s => s.id === item)
  const selected = pages.find(p => p.chapter === legacy?.chapter || String(p.chapter) === item)
  if (selected) return <>
    <button className="crime-link" onClick={() => open("scenes", `part-${selected.chapter}`)}>Все сцены <ArrowUpRight size={16} /></button>
    <CrimeChapter chapter={selected.chapter} data={data} full />
  </>
  const last = pages.at(-1)?.chapter ?? 0
  const expanded = pages.find(p => item === `part-${p.chapter}`)?.chapter ?? last
  return <>
    <p className="crime-kicker">Закладка · {crimeChapterLabel(last)}</p>
    <h2>Сцены по главам</h2>
    {[...crimeParts].reverse().map(({ start, end, label }) => {
      const group = pages.filter(p => p.chapter >= start && p.chapter <= end)
      return group.length > 0 && <details className="crime-fold crime-scene-group" key={start} open={expanded >= start && expanded <= end}>
        <summary>{label} · {group.length}</summary>
        <div className="crime-cards">{group.map(page =>
          <button key={page.chapter} onClick={() => open("scenes", String(page.chapter))}>
            {page.image && <img src={mediaUrl(page.image.src)} alt="" loading="lazy" />}
            <small>Глава {page.chapter - start + 1}{page.chapter === last && " · Закладка"}</small>
            {page.title}
            {!!page.views?.length && <span className="crime-voices-label">Три голоса</span>}
          </button>)}</div>
      </details>
    })}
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
      <details className="crime-fold" key={w.id} open={item === w.id}>
        <summary>{w.term}</summary><p>{w.meaning}</p><p>{w.context}</p>
        {w.whyItMatters && <p>{w.whyItMatters}</p>}
        {w.source && <a className="crime-link" href={w.source.url} target="_blank" rel="noreferrer">{w.source.label}</a>}
      </details>)}
  </>
}

export function CrimeReader({ tool, data, work, bookmark, item }: {
  tool: string; data: WorldClientPayload; work: Work; bookmark: Bookmark; item?: string
}) {
  const { addNote, state } = useStore()
  const { education, unlocked, world } = data
  const chapter = chapterOf(bookmark)
  if (!education || !world) return null
  if (tool === "history") return <div className="crime-chapter">
    <img className="crime-author" src={mediaUrl(portrait)} alt={author.name} />
    <div className="crime-copy">
      <p className="crime-kicker">История создания</p><h2>Шесть частей и эпилог</h2>
      {education.creationStory.map(entry => <div key={entry.id}><h3>{entry.title}</h3><p>{entry.body}</p></div>)}
      <div className="crime-inline">
        <Link className="crime-link" href={`/catalog/books/authors/${author.id}`}>О Достоевском <ArrowRight size={16} /></Link>
        <a className="crime-link" target="_blank" rel="noreferrer" href="https://ilibrary.ru/text/69/index.html">Текст романа <ArrowUpRight size={15} /></a>
      </div>
    </div>
  </div>
  if (!chapter) return <BeforeReading />
  if (tool === "companion") {
    const [kind, id] = item?.split(":") ?? []
    return <section id="master-panel-discuss"><WorkCompanion work={work} bookmark={bookmark}
      discussionTarget={id && (kind === "scene" || kind === "place" || kind === "character") ? { kind, id } : null}
      onClearSubject={() => open("companion")} /></section>
  }
  if (tool === "cast" || tool === "atlas" || tool === "gallery")
    return <CrimePictures data={data} bookmark={bookmark} tool={tool} item={item} />
  if (tool === "words") return <Words data={data} item={item} />
  if (tool === "form") return <>
    <h2>Ход романа</h2>
    {unlocked.timeline.map(event => <button key={event.id} className="crime-row"
      onClick={() => open("confusion", String(chapterOf(event.unlockedAt)))}>
      <small>{chapterLabel(chapterOf(event.unlockedAt))}</small>{event.label}<ArrowUpRight size={17} />
    </button>)}
  </>
  if (tool === "context") return <>
    <h2>Время Достоевского</h2>
    {latest(education.eraGuide).map(era => <article className="crime-era" key={era.id}>
      {era.placeId && <button onClick={() => open("atlas", era.placeId)} aria-label="Показать на карте">
        <img src={mediaUrl(unlocked.places.find(p => p.id === era.placeId)?.imageSrc)} alt="" /></button>}
      <div><h3>{era.title}</h3><p>{era.body}</p>
        {era.source && <a className="crime-link" href={era.source.url} target="_blank" rel="noreferrer">{era.source.label}</a>}
      </div>
    </article>)}
    <Words data={data} />
  </>
  const { scenes = [], debates = [] } = education.study ?? {}
  const parallels = education.study?.parallels.filter(p => !p.a.locked && !p.b.locked) ?? []
  if (tool === "scenes") return <CrimeScenes data={data} item={item} />
  if (tool === "parallels" && !parallels.length) return <CrimeWorld data={data} />
  if (tool === "parallels") {
    const sorted = [...parallels].sort((a, b) => Math.max(b.a.chapter, b.b.chapter) - Math.max(a.a.chapter, a.b.chapter))
    const current = sorted.find(p => p.id === item) ?? sorted[0]
    return <>
      <p className="crime-kicker">Два разговора · Параллели</p><h2>{current.title}</h2>
      <div className="crime-pair">{[current.a, current.b].map(side => {
        if (side.locked) return null
        const focus = data.crimeFocus?.[side.chapter - 1]
        const prompt = data.chapterGuides[side.chapter - 1]?.hint
        const reply = prompt && state.notes.find(note => note.workId === work.id && !note.deletedAt &&
          chapterOf(note.bookmark) === side.chapter && note.text.startsWith(`${prompt}\n\n`))
        const image = scenes.find(s => s.chapter === side.chapter)?.imageSrc ??
          unlocked.characters.find(c => c.id === focus?.people[0])?.portrait?.imageSrc
        return <article key={side.label}>
          {image && <img src={mediaUrl(image)} alt="" />}<h3>{side.label}</h3><p>{side.observation}</p>
          {reply && <details className="crime-fold"><summary>Моя запись к этой главе</summary>
            <p>{reply.text.slice(prompt.length + 2)}</p></details>}
          <div className="crime-inline">
            <button className="crime-link" onClick={() => open("confusion", String(side.chapter))}>
              {chapterLabel(side.chapter)} <ArrowUpRight size={16} /></button>
            <a className="crime-link" target="_blank" rel="noreferrer" href={side.source.url}>К тексту <ArrowUpRight size={15} /></a>
          </div>
        </article>
      })}</div>
      <CrimeThought chapter={chapter} question={current.question} />
      {sorted.map(pair => <button key={pair.id} className="crime-row" aria-pressed={pair === current}
        onClick={() => open("parallels", pair.id)}>{pair.title}<ArrowUpRight size={17} /></button>)}
    </>
  }
  if (tool === "voices" && debates.length) {
    const sorted = latest(debates)
    const debate = sorted.find(d => d.id === item) ?? sorted[0]
    return <>
      <p className="crime-kicker">Спор голосов</p><h2>{debate.question}</h2>
      <div className="crime-pair">{debate.positions.map(position => <article key={position.label}>
        <h3>{position.label}</h3><p>{position.argument}</p>
      </article>)}</div>
      <a className="crime-link" target="_blank" rel="noreferrer" href={debate.source.url}>{debate.source.label} <ArrowUpRight size={16} /></a>
      <CrimeThought question={debate.prompt} chapter={chapter} />
      {sorted.map(d => <button key={d.id} className="crime-row" aria-pressed={d === debate}
        onClick={() => open("voices", d.id)}>{d.question}<ArrowUpRight size={17} /></button>)}
    </>
  }
  if (tool === "quiz" && world.understandingCheck) return <BookUnderstandingCheck workTitle="Преступления и наказания"
    boundaryLabel="После эпилога" savedBoundary="последней главе эпилога" questions={world.understandingCheck.questions}
    onOpenNotes={() => open("diary")} onReview={id => open("confusion", id)}
    onSave={text => addNote(work.id, bookmark, text)} />
  if (tool === "practice" && education.activities.length) return <>
    <h2>Попробовать самому</h2>
    {latest(education.activities).map((activity, i) => <details key={activity.id} open={!i} className="crime-fold">
      <summary>{activity.title}</summary><CrimeThought chapter={chapter} question={activity.prompt} />
      {activity.hint && <p>{activity.hint}</p>}
    </details>)}
  </>
  const topic = unlocked.confusionNodes.find(t => t.id === item)
  const requested = item && /^\d+$/.test(item) ? Number(item) : 0
  const shown = requested && requested <= chapter ? requested : chapterOf(topic?.unlockedAt) || chapter
  return <>
    <CrimeChapter data={data} chapter={shown} full />
    {unlocked.confusionNodes.map(node => <details className="crime-fold" key={node.id} open={node.id === item}>
      <summary>{node.title}</summary>
      <p>{node.summary}</p>
      {node.discussionQuestion && <p><em>{node.discussionQuestion}</em></p>}
    </details>)}
    <CrimeTrail data={data} />
  </>
}
