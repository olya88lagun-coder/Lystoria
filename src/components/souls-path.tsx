"use client"

import { useState } from "react"
import { ArrowUpRight, Feather } from "lucide-react"
import { soulsSceneImage } from "@/lib/souls-art"
import { soulsChapters, soulsChapterUrl, soulsParts } from "@/lib/souls-chapters"
import { heroHeading } from "@/lib/souls-journal"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import type { Bookmark } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import type { StudyScene } from "@/lib/literary-study"
import { SoulsSave } from "./souls-journal"
import { openReadingView as open } from "./reading-screens"
import { ZoomableImage } from "./zoomable-image"

export const chapterOf = (mark?: Bookmark) => mark?.kind === "chapter" ? mark.index : 0
export const chapterLabel = (index: number) => soulsChapters[index - 1]?.label
const familiarNames: Record<string, string> = {
  chichikov: "Чичиков", manilov: "Манилов", sobakevich: "Собакевич", nozdrev: "Ноздрёв",
  korobochka: "Коробочка", plyushkin: "Плюшкин", selifan: "Селифан", petrushka: "Петрушка",
  governor: "Губернатор", "pleasant-lady": "Дама", "lady-all": "Хозяйка", postmaster: "Почтмейстер",
  narrator: "Рассказчик",
}

function savedReply(text: string, prefixes: string[]) {
  const prefix = prefixes.find(item => text.startsWith(item))
  return prefix ? text.slice(prefix.length) : undefined
}

export function SoulsThought({ question, chapter, choices = [], observation, earlier, mode }: {
  question: string; chapter: number; choices?: string[]; observation?: string
  earlier?: string; mode?: string
}) {
  const { ready, state, addNote, trashNote } = useStore()
  const prefixes = [question, earlier].filter((item): item is string => !!item).map(item => item + "\n\n")
  const last = state.notes.find(note => !note.deletedAt && note.workId === "dead-souls" &&
    chapterOf(note.bookmark) === chapter && prefixes.some(prefix => note.text.startsWith(prefix)))
  const previous = last && savedReply(last.text, prefixes)
  const restored = previous?.split("\n")[0]
  const restoredChoice = choices.findIndex(item => item === restored)
  const [choice, setChoice] = useState<number | undefined>(restoredChoice >= 0 ? restoredChoice : previous ? choices.length : undefined)
  const [draft, setDraft] = useState(previous ? previous.split("\n").slice(restoredChoice >= 0 ? 1 : 0).join("\n") : "")
  const [notice, setNotice] = useState("")
  const prefix = question + "\n\n"
  const answer = [choice !== undefined && choices[choice], draft.trim()].filter(Boolean).join("\n")
  const saved = !!last && prefixes.some(item => last.text === item + answer)
  const quiet = mode === "pause" || mode === "detail"
  return <div className="souls-thought" data-mode={mode}>
    <h3>{question}</h3>
    {!!choices.length && !quiet && <div className="souls-choices" role="group" aria-label="Мой взгляд">
      {[...choices, "У меня другой ответ"].map((text, i) => <button key={text}
        aria-pressed={choice === i} onClick={() => { setChoice(i); setNotice("") }}>{text}</button>)}
    </div>}
    {observation && <details className="souls-fold" open={mode === "detail" ? choice !== undefined : choice !== undefined && !quiet}>
      <summary>{mode === "detail" ? "Что я заметил в тексте" : "Взгляд на текст"}</summary><p>{observation}</p>
    </details>}
    {quiet && choice === undefined && <button className="souls-link" onClick={() => setChoice(choices.length)}>
      Записать свою мысль</button>}
    {quiet && !!choices.length && choice !== undefined && <div className="souls-choices" role="group" aria-label="Мой взгляд">
      {[...choices, "У меня другой ответ"].map((text, i) => <button key={text}
        aria-pressed={choice === i} onClick={() => setChoice(i)}>{text}</button>)}
    </div>}
    {previous && !saved && <details className="souls-fold"><summary>Мой прошлый ответ</summary>
      <p>{previous}</p>
    </details>}
    {(choice !== undefined || !choices.length) && <>
      <label className="souls-write">Моя мысль
        <textarea aria-label="Моя мысль" rows={2} value={draft} onChange={event => setDraft(event.target.value)}
          placeholder={choice !== undefined && choices[choice] ? "Добавить пару слов…" : "Как вы это видите?"} />
      </label>
      {saved ? <div className="souls-inline">
        <button className="souls-link" onClick={() => open("diary")}>В дневнике <ArrowUpRight size={17} /></button>
        <button className="souls-link" onClick={() => { if (last) trashNote(last.id); setNotice("Запись убрана из дневника.") }}>Отменить</button>
      </div> : <button className="souls-action" disabled={!answer || !ready} onClick={() => {
        addNote("dead-souls", { kind: "chapter", ...soulsChapters[chapter - 1] }, prefix + answer)
        setNotice("Ответ сохранён в дневнике.")
      }}>
        <Feather size={16} />Сохранить в дневник
      </button>}
    </>}
    {notice && <p role="status">{notice}</p>}
  </div>
}

function ChapterViews({ focus, data }: { focus: NonNullable<WorldClientPayload["soulsFocus"]>[number]; data: WorldClientPayload }) {
  const { ready, addNote } = useStore()
  const [selected, setSelected] = useState(0)
  const [draft, setDraft] = useState("")
  const [notice, setNotice] = useState("")
  const views = focus.views?.flatMap(view => {
    if (view.id === "narrator") return [{ ...view, name: "Рассказчик", image: undefined as string | undefined }]
    const person = data.unlocked.characters.find(item => item.id === view.id)
    return person ? [{ ...view, name: person.name, image: person.portrait?.imageSrc }] : []
  })
  if (!views?.length) return null
  const current = views[Math.min(selected, views.length - 1)]
  const heading = heroHeading(current.name, current.question)
  return <div className="souls-witness">
    <p className="souls-kicker">Взгляд рассказчика</p>
    <div role="group" aria-label="Чей голос">
      {views.map((view, i) => <button key={view.id} aria-pressed={selected === i}
        aria-label={view.name} onClick={() => { setSelected(i); setDraft(""); setNotice("") }}>
        {view.image && <img src={mediaUrl(view.image)} alt="" />}
        {familiarNames[view.id] ?? view.name.split(" ")[0]}
      </button>)}
    </div>
    <p aria-live="polite">{current.text}</p>
    <label className="souls-write">{current.question}
      <textarea rows={2} value={draft} onChange={event => setDraft(event.target.value)} />
    </label>
    <button className="souls-action" disabled={!draft.trim() || !ready} onClick={() => {
      addNote("dead-souls", { kind: "chapter", ...soulsChapters[focus.chapter - 1] }, `${heading}\n\n${draft.trim()}`)
      setDraft(""); setNotice("Взгляд сохранён в дневнике.")
    }}>Сохранить этот взгляд</button>
    {notice && <p role="status">{notice}</p>}
  </div>
}

function Witnesses({ scene, data }: { scene: StudyScene; data: WorldClientPayload }) {
  const [selected, setSelected] = useState(0)
  const views = scene.witnesses?.flatMap(witness => {
    const person = data.unlocked.characters.find(c => c.id === witness.characterId)
    return person ? [{ ...witness, person }] : []
  })
  if (!views?.length) return null
  return <div className="souls-witness">
    <p className="souls-kicker">Взгляд рассказчика</p>
    <div role="group" aria-label="Чей голос">
      {views.map(({ person }, i) => <button key={person.id} aria-pressed={selected === i}
        aria-label={person.name} onClick={() => setSelected(i)}>
        <img src={mediaUrl(person.portrait?.imageSrc)} alt="" />
        {familiarNames[person.id] ?? person.name.split(" ")[0]}
      </button>)}
    </div>
    <p aria-live="polite">{views[selected].observation}</p>
  </div>
}

export function SoulsChapter({ chapter, data, full = false, sceneId }: {
  chapter: number; data: WorldClientPayload; full?: boolean; sceneId?: string
}) {
  const { unlocked, education } = data
  const chapterScenes = (data.soulsFocus ?? []).filter(page => page.chapter === chapter)
  const focus = chapterScenes.find(page => page.id === sceneId) ?? chapterScenes.at(-1)
  const topic = unlocked.confusionNodes.find(node => node.unlockedAt.kind === "chapter" && node.unlockedAt.index === chapter)
  if (!focus) return null
  const people = focus.people.flatMap(id => unlocked.characters.filter(c => c.id === id))
  const place = unlocked.places.find(p => p.id === focus.place)
  const scene = education?.study?.scenes.find(s => s.chapter === chapter)
  const art = soulsSceneImage(focus.id, data)
  const image = mediaUrl(art?.src)
  const words = education?.glossary.filter(word => chapterOf(word.unlockedAt) === chapter)
  const debate = education?.study?.debates.find(d => chapterOf(d.unlockedAt) === chapter)
  const pair = education?.study?.parallels.find(p => Math.max(p.a.chapter, p.b.chapter) === chapter)
  return <>
    {chapterScenes.length > 1 && <div className="souls-scene-nav" role="group" aria-label="Сцены главы">
      <span>Сцена</span>
      {chapterScenes.map(page => <button key={page.id} type="button" aria-label={page.title}
        aria-pressed={page.id === focus.id} onClick={() => open(full ? "confusion" : "path", page.id)}>{page.scene}</button>)}
    </div>}
    <article className="souls-chapter" data-mode={focus.mode}>
      <div className="souls-art">
        {image && art && <ZoomableImage src={image} className="souls-plate" loading="eager"
          imgClassName={art.portrait ? "souls-portrait" : undefined}
          alt={art.alt} />}
        {focus.image && art?.src === focus.image.src && <SoulsSave kind="plate" id={focus.id} chapter={chapter} />}
      </div>
      <div className="souls-copy">
        <p className="souls-kicker">{chapterLabel(chapter)} · сцена {focus.scene}</p>
        <h2>{focus.title}</h2>
        {focus.line && <blockquote className="souls-line">{focus.line}</blockquote>}
        {focus.mode === "echo" && focus.echo && <button className="souls-link" onClick={() => open("confusion", String(focus.echo))}>
          Вернуться к {chapterLabel(focus.echo)} <ArrowUpRight size={15} /></button>}
        {full && scene && scene.chapter === focus.chapter && focus.scene === chapterScenes.at(-1)?.scene && <p>{scene.observation}</p>}
        <SoulsThought key={focus.id} chapter={chapter} question={focus.question} earlier={topic?.discussionQuestion}
          choices={focus.choices} observation={focus.observation} mode={focus.mode} />
        {full && scene?.interpretation && focus.scene === chapterScenes.at(-1)?.scene && <details className="souls-fold"><summary>Как ещё прочитать сцену</summary>
          <p>{scene.interpretation}</p>
        </details>}
        <div className="souls-inline">
          {scene && focus.scene === chapterScenes.at(-1)?.scene && <SoulsSave kind="scene" chapter={chapter} id={scene.id} />}
          <button className="souls-link" onClick={() => open("companion", topic ? `scene:${topic.id}` : undefined)}>Обсудить с лисом <ArrowUpRight size={16} /></button>
        </div>
      </div>
    </article>
    {focus.mode === "views" ? <ChapterViews key={focus.id} focus={focus} data={data} />
      : scene && focus.scene === chapterScenes.at(-1)?.scene && <Witnesses key={scene.id} scene={scene} data={data} />}
    <div className="souls-related">
      {people.map(c => <button key={c.id} onClick={() => open("cast", c.id)}>
        <img src={mediaUrl(c.portrait?.imageSrc)} alt="" />{c.name}
      </button>)}
      {place && <button onClick={() => open("atlas", place.id)}><img src={mediaUrl(place.imageSrc)} alt="" />{place.name}</button>}
    </div>
    <div className="souls-inline">
      {!full && topic && <button className="souls-link" onClick={() => open("confusion", topic.id)}>Разбор главы <ArrowUpRight size={15} /></button>}
      {debate && <button className="souls-link" onClick={() => open("voices", debate.id)}>Два прочтения <ArrowUpRight size={15} /></button>}
      {pair && <button className="souls-link" onClick={() => open("parallels", pair.id)}>Перекличка сцен <ArrowUpRight size={15} /></button>}
      {words?.map(word => <button key={word.id} className="souls-link" onClick={() => open("words", word.id)}>{word.term} <ArrowUpRight size={15} /></button>)}
      <a className="souls-link" target="_blank" rel="noreferrer" href={soulsChapterUrl(chapter)}>
        Перечитать главу <ArrowUpRight size={15} /></a>
    </div>
  </>
}

export function SoulsTrail({ data }: { data: WorldClientPayload }) {
  const pages = data.soulsFocus ?? []
  return <details className="souls-fold souls-trail">
    <summary>Прочитанные сцены · {pages.length}</summary>
    {soulsParts.filter(part => part.start <= pages.length).map(part => <details key={part.start} className="souls-fold">
      <summary>{part.label}</summary>
      {pages.filter(page => page.chapter >= part.start && page.chapter <= part.end).map(page => <button className="souls-link" key={page.id}
        onClick={() => open("confusion", page.id)}>{soulsChapters[page.chapter - 1]?.chapter}.{page.scene} {page.title}</button>)}
    </details>)}
  </details>
}
