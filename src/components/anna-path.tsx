"use client"

import { useState } from "react"
import { ArrowUpRight, Feather } from "lucide-react"
import { annaChapterImage } from "@/lib/anna-art"
import { annaChapters, annaChapterUrl, annaParts } from "@/lib/anna-chapters"
import { heroHeading } from "@/lib/anna-journal"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import type { Bookmark } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import type { StudyScene } from "@/lib/literary-study"
import { AnnaSave } from "./anna-journal"
import { openReadingView as open } from "./reading-screens"
import { ZoomableImage } from "./zoomable-image"

export const chapterOf = (mark?: Bookmark) => mark?.kind === "chapter" ? mark.index : 0
export const chapterLabel = (index: number) => annaChapters[index - 1]?.label
const familiarNames: Record<string, string> = {
  kitty: "Кити", stiva: "Стива", dolly: "Долли", vronsky: "Вронский", karenin: "Каренин",
  levin: "Левин", betsy: "Бетси", lydia: "Лидия Ивановна", koznyshhev: "Кознышев",
  sviazhsky: "Свияжский", veselovsky: "Весловский",
}

function savedReply(text: string, prefixes: string[]) {
  const prefix = prefixes.find(item => text.startsWith(item))
  return prefix ? text.slice(prefix.length) : undefined
}

export function AnnaThought({ question, chapter, choices = [], observation, earlier, mode }: {
  question: string; chapter: number; choices?: string[]; observation?: string
  earlier?: string; mode?: string
}) {
  const { ready, state, addNote, trashNote } = useStore()
  const prefixes = [question, earlier].filter((item): item is string => !!item).map(item => item + "\n\n")
  const last = state.notes.find(note => !note.deletedAt && note.workId === "anna-karenina" &&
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
  return <div className="anna-thought" data-mode={mode}>
    <h3>{question}</h3>
    {!!choices.length && !quiet && <div className="anna-choices" role="group" aria-label="Мой взгляд">
      {[...choices, "У меня другой ответ"].map((text, i) => <button key={text}
        aria-pressed={choice === i} onClick={() => { setChoice(i); setNotice("") }}>{text}</button>)}
    </div>}
    {observation && <details className="anna-fold" open={mode === "detail" ? choice !== undefined : choice !== undefined && !quiet}>
      <summary>{mode === "detail" ? "Что я заметил в тексте" : "Взгляд на текст"}</summary><p>{observation}</p>
    </details>}
    {quiet && choice === undefined && <button className="anna-link" onClick={() => setChoice(choices.length)}>
      Записать свою мысль</button>}
    {quiet && !!choices.length && choice !== undefined && <div className="anna-choices" role="group" aria-label="Мой взгляд">
      {[...choices, "У меня другой ответ"].map((text, i) => <button key={text}
        aria-pressed={choice === i} onClick={() => setChoice(i)}>{text}</button>)}
    </div>}
    {previous && !saved && <details className="anna-fold"><summary>Мой прошлый ответ</summary>
      <p>{previous}</p>
    </details>}
    {(choice !== undefined || !choices.length) && <>
      <label className="anna-write">Моя мысль
        <textarea aria-label="Моя мысль" rows={2} value={draft} onChange={event => setDraft(event.target.value)}
          placeholder={choice !== undefined && choices[choice] ? "Добавить пару слов…" : "Как вы это видите?"} />
      </label>
      {saved ? <div className="anna-inline">
        <button className="anna-link" onClick={() => open("diary")}>В дневнике <ArrowUpRight size={17} /></button>
        <button className="anna-link" onClick={() => { if (last) trashNote(last.id); setNotice("Запись убрана из дневника.") }}>Отменить</button>
      </div> : <button className="anna-action" disabled={!answer || !ready} onClick={() => {
        addNote("anna-karenina", { kind: "chapter", ...annaChapters[chapter - 1] }, prefix + answer)
        setNotice("Ответ сохранён в дневнике.")
      }}>
        <Feather size={16} />Сохранить в дневник
      </button>}
    </>}
    {notice && <p role="status">{notice}</p>}
  </div>
}

function ChapterViews({ chapter, data }: { chapter: number; data: WorldClientPayload }) {
  const { ready, addNote } = useStore()
  const focus = data.annaFocus?.[chapter - 1]
  const [selected, setSelected] = useState(0)
  const [draft, setDraft] = useState("")
  const [notice, setNotice] = useState("")
  const views = focus?.views?.flatMap(view => {
    const person = data.unlocked.characters.find(item => item.id === view.id)
    return person ? [{ ...view, person }] : []
  })
  if (!views?.length) return null
  const current = views[Math.min(selected, views.length - 1)]
  const heading = heroHeading(current.person.name, current.question)
  return <div className="anna-witness">
    <p className="anna-kicker">Глазами героев</p>
    <div role="group" aria-label="Чей взгляд">
      {views.map(({ person }, i) => <button key={person.id} aria-pressed={selected === i}
        aria-label={person.name} onClick={() => { setSelected(i); setDraft(""); setNotice("") }}>
        <img src={mediaUrl(person.portrait?.imageSrc)} alt="" />
        {familiarNames[person.id] ?? person.name.split(" ")[0]}
      </button>)}
    </div>
    <p aria-live="polite">{current.text}</p>
    <label className="anna-write">{current.question}
      <textarea rows={2} value={draft} onChange={event => setDraft(event.target.value)} />
    </label>
    <button className="anna-action" disabled={!draft.trim() || !ready} onClick={() => {
      addNote("anna-karenina", { kind: "chapter", ...annaChapters[chapter - 1] }, `${heading}\n\n${draft.trim()}`)
      setDraft(""); setNotice("Взгляд сохранён в истории героя.")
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
  return <div className="anna-witness">
    <p className="anna-kicker">Глазами героев</p>
    <div role="group" aria-label="Чей взгляд">
      {views.map(({ person }, i) => <button key={person.id} aria-pressed={selected === i}
        aria-label={person.name} onClick={() => setSelected(i)}>
        <img src={mediaUrl(person.portrait?.imageSrc)} alt="" />
        {familiarNames[person.id] ?? person.name.split(" ")[0]}
      </button>)}
    </div>
    <p aria-live="polite">{views[selected].observation}</p>
  </div>
}

export function AnnaChapter({ chapter, data, full = false }: {
  chapter: number; data: WorldClientPayload; full?: boolean
}) {
  const { unlocked, education } = data
  const focus = data.annaFocus?.[chapter - 1]
  const topic = unlocked.confusionNodes[chapter - 1]
  if (!focus || !topic || !topic.discussionQuestion) return null
  const people = focus.people.flatMap(id => unlocked.characters.filter(c => c.id === id))
  const place = unlocked.places.find(p => p.id === focus.place)
  const scene = education?.study?.scenes.find(s => s.chapter === chapter)
  const art = annaChapterImage(chapter, data)
  const image = mediaUrl(art?.src)
  const words = education?.glossary.filter(word => chapterOf(word.unlockedAt) === chapter)
  const debate = education?.study?.debates.find(d => chapterOf(d.unlockedAt) === chapter)
  const pair = education?.study?.parallels.find(p => Math.max(p.a.chapter, p.b.chapter) === chapter)
  const question = focus.question ?? topic.discussionQuestion
  return <>
    <article className="anna-chapter" data-mode={focus.mode}>
      <div className="anna-art">
        {image && art && <ZoomableImage src={image} className="anna-plate" loading="eager"
          imgClassName={art.portrait ? "anna-portrait" : undefined}
          alt={art.alt} />}
        {focus.image && art?.src === focus.image.src && <AnnaSave kind="plate" id={String(chapter)} chapter={chapter} />}
        {focus.mode === "views" ? <ChapterViews key={chapter} chapter={chapter} data={data} />
          : scene && <Witnesses key={scene.id} scene={scene} data={data} />}
      </div>
      <div className="anna-copy">
        {full && <p className="anna-kicker">{chapterLabel(chapter)}</p>}
        <h2>{full && scene ? scene.title : topic.title}</h2>
        {focus.line && <blockquote className="anna-line">{focus.line}</blockquote>}
        {focus.mode === "echo" && focus.echo && <button className="anna-link" onClick={() => open("confusion", `reading-${focus.echo}`)}>
          Перечитать · {chapterLabel(focus.echo)} <ArrowUpRight size={15} /></button>}
        {full && scene && <p>{scene.observation}</p>}
        <AnnaThought key={chapter} chapter={chapter} question={question} earlier={topic.discussionQuestion}
          choices={focus.choices} observation={topic.summary} mode={focus.mode} />
        {full && scene?.interpretation && <details className="anna-fold"><summary>Как ещё прочитать сцену</summary>
          <p>{scene.interpretation}</p>
        </details>}
        <div className="anna-inline">
          {scene && <AnnaSave kind="scene" chapter={chapter} id={scene.id} />}
          <button className="anna-link" onClick={() => open("companion", `scene:${topic.id}`)}>Обсудить с лисом <ArrowUpRight size={16} /></button>
        </div>
      </div>
    </article>
    <div className="anna-related">
      {people.map(c => <button key={c.id} onClick={() => open("cast", c.id)}>
        <img src={mediaUrl(c.portrait?.imageSrc)} alt="" />{c.name}
      </button>)}
      {place && <button onClick={() => open("atlas", place.id)}><img src={mediaUrl(place.imageSrc)} alt="" />{place.name}</button>}
    </div>
    <div className="anna-inline">
      {!full && <button className="anna-link" onClick={() => open("confusion", topic.id)}>Разбор главы <ArrowUpRight size={15} /></button>}
      {debate && <button className="anna-link" onClick={() => open("voices", debate.id)}>Два прочтения <ArrowUpRight size={15} /></button>}
      {pair && <button className="anna-link" onClick={() => open("parallels", pair.id)}>Перекличка сцен <ArrowUpRight size={15} /></button>}
      {words?.map(word => <button key={word.id} className="anna-link" onClick={() => open("words", word.id)}>{word.term} <ArrowUpRight size={15} /></button>)}
      <a className="anna-link" target="_blank" rel="noreferrer" href={annaChapterUrl(chapter)}>
        Перечитать главу <ArrowUpRight size={15} /></a>
    </div>
  </>
}

export function AnnaTrail({ data }: { data: WorldClientPayload }) {
  const topics = data.unlocked.confusionNodes
  return <details className="anna-fold anna-trail">
    <summary>Прочитанные главы · {topics.length}</summary>
    {annaParts.filter(part => part.start <= topics.length).map(part => <details key={part.start} className="anna-fold">
      <summary>{part.label}</summary>
      {topics.slice(part.start - 1, part.end).map((topic, index) => <button className="anna-link" key={topic.id}
        onClick={() => open("confusion", topic.id)}>{index + 1}. {topic.title}</button>)}
    </details>)}
  </details>
}
