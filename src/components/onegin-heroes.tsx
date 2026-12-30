"use client"

import { useState } from "react"
import { Feather } from "lucide-react"
import { heroHeading, heroReply } from "@/lib/onegin-journal"
import { mediaUrl } from "@/lib/media-url"
import { noteSaveError } from "@/lib/notes"
import { useStore } from "@/lib/store"
import type { Bookmark, Note } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { openReadingView } from "./reading-screens"

export function OneginHeroes({ data, bookmark, notes }: {
  data?: WorldClientPayload; bookmark: Bookmark; notes: Note[]
}) {
  const { ready, addNote } = useStore()
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const people = data?.unlocked.characters ?? []
  const replies = notes.flatMap(note => {
    if (note.deletedAt || note.bookmark.kind !== "chapter" || note.bookmark.index > chapter) return []
    const person = people.find(item => heroReply(note.text, item.name))
    return person ? [{ note, person, text: heroReply(note.text, person.name)! }] : []
  }).sort((a, b) => a.note.createdAt.localeCompare(b.note.createdAt))
  const current = data?.oneginScenes?.filter(scene => scene.chapter === chapter).flatMap(scene => scene.people) ?? []
  const cast = people.filter(person => current.includes(person.id) || replies.some(item => item.person.id === person.id))
  const [picked, setPicked] = useState<string>()
  const [draft, setDraft] = useState("")
  const [writing, setWriting] = useState(false)
  const [failed, setFailed] = useState(false)
  const selected = cast.find(person => person.id === picked) ?? cast[0]
  if (!chapter || !selected) return null
  const story = replies.filter(item => item.person.id === selected.id)
  const question = data?.oneginScenes?.flatMap(scene => scene.views ?? []).findLast(view => view.id === selected.id)?.question
    ?? "Как я отношусь к этому герою?"
  return <section className="onegin-heroes" aria-label="Я и герои">
    <h3>Я и герои</h3>
    <div className="onegin-heroes-cast" role="group" aria-label="Герои">
      {cast.map(person => <button key={person.id} type="button" aria-pressed={person.id === selected.id}
        onClick={() => { setPicked(person.id); setWriting(false); setDraft(""); setFailed(false) }}>
        {person.portrait?.imageSrc && <img src={mediaUrl(person.portrait.imageSrc)} alt="" />}
        <span>{person.name}</span>
      </button>)}
    </div>
    <div className="onegin-heroes-story">
      {selected.portrait?.imageSrc && <img src={mediaUrl(selected.portrait.imageSrc)} alt="" />}
      <div>
        <p>{selected.name}</p>
        {story.map(({ note, text }) => <article key={note.id}>
          <small>{note.bookmark.kind === "chapter" ? note.bookmark.label : ""}</small>
          <p>{text}</p>
          <button type="button" className="onegin-link" onClick={() => openReadingView("path", String(note.bookmark.kind === "chapter" ? note.bookmark.index : chapter))}>
            Вернуться к главе
          </button>
        </article>)}
        {!story.length && <p>Пока нет записей об этом герое. Можно ответить на сцене или записать отношение здесь.</p>}
        <button type="button" className="onegin-link" aria-expanded={writing} onClick={() => setWriting(!writing)}>
          <Feather size={16} aria-hidden="true" />Записать своё отношение
        </button>
        {writing && <form onSubmit={event => {
          event.preventDefault()
          if (!draft.trim() || !ready) return
          if (!addNote("eugene-onegin", bookmark, `${heroHeading(selected.name, question)}\n\n${draft.trim()}`, "onegin-opening")) return setFailed(true)
          setFailed(false)
          setDraft("")
          setWriting(false)
        }}>
          <label>{question}
            <textarea rows={3} value={draft} onChange={event => { setDraft(event.target.value); setFailed(false) }} />
          </label>
          {failed && <p role="alert">{noteSaveError}</p>}
          <button type="submit" className="onegin-action" disabled={!ready || !draft.trim()}>Сохранить запись</button>
        </form>}
      </div>
    </div>
  </section>
}
