"use client"

import { useState } from "react"
import { ArrowUpRight, Feather } from "lucide-react"
import { annaChapters, annaChapterUrl, annaParts } from "@/lib/anna-chapters"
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

export function AnnaThought({ question, chapter, choices = [], observation }: {
  question: string; chapter: number; choices?: string[]; observation?: string
}) {
  const { ready, state, addNote } = useStore()
  const [choice, setChoice] = useState<number>()
  const [draft, setDraft] = useState("")
  const prefix = question + "\n\n"
  const answer = [choice !== undefined && choices[choice], draft.trim()].filter(Boolean).join("\n")
  const last = state.notes.find(note => !note.deletedAt && note.workId === "anna-karenina" &&
    chapterOf(note.bookmark) === chapter && note.text.startsWith(prefix))
  const saved = last?.text === prefix + answer
  return <div className="anna-thought">
    <h3>{question}</h3>
    {!!choices.length && <div className="anna-choices" role="group" aria-label="Мой взгляд">
      {[...choices, "У меня другой ответ"].map((text, i) => <button key={text}
        aria-pressed={choice === i} onClick={() => setChoice(i)}>{text}</button>)}
    </div>}
    {observation && <details className="anna-fold" open={choice !== undefined}>
      <summary>Взгляд на текст</summary><p>{observation}</p>
    </details>}
    {last && !saved && <details className="anna-fold"><summary>Мой прошлый ответ</summary>
      <p>{last.text.slice(prefix.length)}</p>
    </details>}
    {(choice !== undefined || !choices.length) && <>
      <textarea aria-label="Моя мысль" rows={2} value={draft} onChange={event => setDraft(event.target.value)}
        placeholder={choice !== undefined && choices[choice] ? "Добавить пару слов…" : "Как вы это видите?"} />
      {saved ? <button className="anna-link" onClick={() => open("diary")}>В дневнике <ArrowUpRight size={17} /></button>
        : <button className="anna-action" disabled={!answer || !ready} onClick={() =>
          addNote("anna-karenina", { kind: "chapter", ...annaChapters[chapter - 1] }, prefix + answer)}>
          <Feather size={16} />Сохранить в дневник
        </button>}
    </>}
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
  const src = scene?.imageSrc ?? place?.imageSrc ?? people[0]?.portrait?.imageSrc
  const image = mediaUrl(src)
  const words = education?.glossary.filter(word => chapterOf(word.unlockedAt) === chapter)
  const debate = education?.study?.debates.find(d => chapterOf(d.unlockedAt) === chapter)
  const echo = education?.study?.parallels.find(p => Math.max(p.a.chapter, p.b.chapter) === chapter)
  return <>
    <article className="anna-chapter">
      <div className="anna-art">
        {image && <ZoomableImage src={image} className="anna-plate" loading="eager"
          imgClassName={src?.includes("/portraits/") ? "anna-portrait" : undefined}
          alt={scene?.imageAlt ?? place?.name ?? people[0]?.name ?? topic.title} />}
        {scene && <Witnesses key={scene.id} scene={scene} data={data} />}
      </div>
      <div className="anna-copy">
        {full && <p className="anna-kicker">{chapterLabel(chapter)}</p>}
        <h2>{full && scene ? scene.title : topic.title}</h2>
        {full && scene && <p>{scene.observation}</p>}
        <AnnaThought chapter={chapter} question={topic.discussionQuestion} choices={focus.choices} observation={topic.summary} />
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
      {echo && <button className="anna-link" onClick={() => open("parallels", echo.id)}>Перекличка сцен <ArrowUpRight size={15} /></button>}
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
