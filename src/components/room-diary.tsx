"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { ArrowRight, ChevronLeft, ChevronRight, Feather, Image as Picture, X } from "lucide-react"
import { useStore } from "@/lib/store"
import { formatBookmark } from "@/lib/bookmark"
import { noteHref, noteLabel } from "@/lib/notes"
import type { Note, Work } from "@/lib/types"
import { getWork } from "@/lib/works"
import { Postcard } from "./room-postcard"

export function RoomQuickNote({ work }: { work: Work }) {
  const { addNote, getProgress } = useStore()
  const { bookmark } = getProgress(work.id)
  const dialog = useRef<HTMLDialogElement>(null)
  const [drafts, change] = useState<Record<string, string>>({})
  const [error, setError] = useState(false)
  const [saved, setSaved] = useState("")
  const draft = drafts[work.id] ?? ""
  function edit(value: string) {
    change(prev => ({ ...prev, [work.id]: value }))
    setError(false)
  }
  return <>
    <button type="button" className="desk-note-trigger" aria-haspopup="dialog" onClick={() => {
      setError(false)
      setSaved("")
      dialog.current?.showModal()
    }}><Feather size={18} aria-hidden />Записать мысль</button>
    <dialog className="desk-dialog" aria-labelledby="quick-heading" ref={dialog}>
      <button type="button" className="desk-close" aria-label="Закрыть" onClick={() => dialog.current?.close()}><X aria-hidden /></button>
      <p className="desk-label">Мой дневник</p>
      <h2 id="quick-heading">{work.title}</h2>
      <p>{formatBookmark(bookmark)}</p>
      <form onSubmit={event => {
        event.preventDefault()
        if (!draft.trim()) return
        if (!addNote(work.id, bookmark, draft, "room")) { setError(true); return }
        edit("")
        setSaved(work.id)
        dialog.current?.close()
      }}>
        <label htmlFor="room-thought">Что хочется запомнить?</label>
        <textarea id="room-thought" rows={5} autoFocus required value={draft} onChange={event => edit(event.target.value)} />
        {error && <p role="alert">Не удалось сохранить запись в браузере. Скопируйте текст и проверьте свободное место.</p>}
        <button type="submit" disabled={!draft.trim()} className="desk-primary">Сохранить в дневнике</button>
      </form>
    </dialog>
    {saved === work.id && <span className="desk-saved" role="status">Сохранено. <Link href="/diary">В дневник</Link></span>}
  </>
}

function dateLabel(note: Note) {
  const date = new Date(note.createdAt)
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
}

function Memory({ notes, onPin }: { notes: Note[]; onPin?: (id: string) => void }) {
  const [index, show] = useState(0)
  const note = notes[index] ?? notes[0]
  const work = getWork(note.workId)
  const date = dateLabel(note)
  return <article className="desk-memory">
    <div aria-live="polite">
      <p>{[date, noteLabel(note)].filter(Boolean).join(" · ")}</p>
      <h3>{work?.title ?? "Запись из дневника"}</h3>
      <blockquote>{note.text}</blockquote>
    </div>
    <div className="desk-memory-actions">
      <Link prefetch={false} href={work ? noteHref(note) : "/diary"}>К записи <ArrowRight size={16} aria-hidden /></Link>
      {onPin && <button type="button" aria-haspopup="dialog" onClick={() => onPin(note.id)}>{note.souvenir ? "Сменить сувенир" : "Оставить сувенир"}</button>}
      {work && <Postcard key={note.id} note={note} work={work} date={date}><Picture size={17} aria-hidden />Сделать открытку</Postcard>}
      {notes.length > 1 && <div className="desk-switch" role="group" aria-label="Листать записи">
        <button type="button" aria-label="Предыдущая запись" onClick={() => show((index + notes.length - 1) % notes.length)}><ChevronLeft size={17} aria-hidden /></button>
        <span>{index + 1} / {notes.length}</span>
        <button type="button" aria-label="Следующая запись" onClick={() => show((index + 1) % notes.length)}><ChevronRight size={17} aria-hidden /></button>
      </div>}
    </div>
  </article>
}

export function RoomDiary({ notes, onPin }: { notes: Note[]; onPin?: (id: string) => void }) {
  return <section className="desk-diary" aria-labelledby="room-diary-title">
    <div className="desk-heading">
      <h2 id="room-diary-title">Из дневника</h2>
      <Link href="/diary">{notes.length ? "Все записи" : "В дневник"} <ArrowRight size={17} aria-hidden /></Link>
    </div>
    {notes.length ? <Memory notes={notes} onPin={onPin} key={notes[0].id} /> :
      <div className="desk-memory">
        <h3>Какая сцена осталась с вами?</h3>
        <p>Запишите пару строк о книге или фильме. Из своей записи можно сделать иллюстрированную открытку.</p>
        <Link href="/diary#choose-story">Выбрать историю для записи <ArrowRight size={16} aria-hidden /></Link>
      </div>}
  </section>
}
