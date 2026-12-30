"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { useStore } from "@/lib/store"
import { getWork } from "@/lib/works"
import { lessonHref } from "@/lib/story-links"
import { noteHref, noteLabel } from "@/lib/notes"
import type { Note } from "@/lib/types"

export function NoteCard({ note, active = true, showWork = false, onChange, children, initiallyConcealed = false }: {
  active?: boolean
  note: Note
  showWork?: boolean
  onChange?: (message: string) => void
  children?: ReactNode
  initiallyConcealed?: boolean
}) {
  const { editNote, trashNote, restoreNote } = useStore()
  const [concealed, setConcealed] = useState(initiallyConcealed)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(note.text)
  const article = useRef<HTMLElement>(null)
  const editor = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const target = article.current
    const hash = `#note-${encodeURIComponent(note.id)}`
    if (!active || !target || window.location.hash !== hash) return

    // Chapter material above the journal can arrive after the local notes.
    // Keep the linked card in view only until the reader takes over.
    const diary = target.closest("#reading-diary")
    const events = new AbortController()
    const observer = diary ? new ResizeObserver(() => {
      if (window.location.hash !== hash || document.activeElement !== target) return stop()
      target.scrollIntoView({ block: "center", behavior: "instant" })
    }) : null
    function stop() {
      observer?.disconnect()
      events.abort()
    }
    target.scrollIntoView({ block: "center", behavior: "instant" })
    target.focus({ preventScroll: true })
    if (diary && observer) {
      observer.observe(diary)
      for (const type of ["pointerdown", "wheel", "keydown", "touchstart"]) {
        window.addEventListener(type, stop, { signal: events.signal, passive: true })
      }
      target.addEventListener("blur", stop, { signal: events.signal })
    }
    return stop
  }, [note.id, active])
  if (!active) return null
  function beginEdit() { setDraft(note.text); setEditing(true); requestAnimationFrame(() => editor.current?.focus()) }
  if (concealed) return <article id={`note-${note.id}`} ref={article} tabIndex={-1} className="note-card">
    <p className="note-meta">Запись к более поздней главе</p>
    <button type="button" className="reading-link" onClick={() => { setConcealed(false); article.current?.focus() }}>Показать запись</button>
  </article>
  return <article id={`note-${note.id}`} ref={article} tabIndex={-1} className="note-card">
    <p className="note-meta">{showWork && <>{getWork(note.workId)?.title ?? "Произведение"} · </>}{noteLabel(note)}</p>
    <p className="note-date"><time dateTime={note.createdAt}>{new Date(note.createdAt).toLocaleDateString("ru-RU")}</time>{note.updatedAt && " · изменено"}</p>
    {editing ? <form className="note-editor" onSubmit={event => {
      event.preventDefault(); if (!draft.trim()) return
      editNote(note.id, draft); setEditing(false); onChange?.("Изменения сохранены."); article.current?.focus()
    }}>
      <label htmlFor={`edit-${note.id}`}>Текст записи</label>
      <textarea ref={editor} id={`edit-${note.id}`} value={draft} onChange={event => setDraft(event.target.value)} rows={6} />
      <p className="note-hint">Произведение и глава этой записи сохранятся.</p>
      <div className="note-actions"><button type="submit" disabled={!draft.trim()}>Сохранить изменения</button><button type="button" onClick={() => { setEditing(false); article.current?.focus() }}>Отмена</button></div>
    </form> : <>
      {children ?? <p className="note-text">{note.text}</p>}
      <div className="note-actions">
        {note.deletedAt ? <button type="button" onClick={() => { restoreNote(note.id); onChange?.("Запись восстановлена.") }}>Восстановить запись</button> : <>
          <button type="button" onClick={beginEdit}>Изменить запись</button>
          <button type="button" onClick={() => { trashNote(note.id); onChange?.("Запись перемещена в корзину. Её можно восстановить.") }}>В корзину</button>
        </>}
        {note.origin === "lesson" && !note.deletedAt && <Link href={lessonHref(note.workId)}>К вопросу</Link>}
        {showWork && !note.deletedAt && <Link href={noteHref(note)}>Открыть в произведении</Link>}
      </div>
    </>}
  </article>
}
