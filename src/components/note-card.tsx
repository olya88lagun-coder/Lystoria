"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useStore } from "@/lib/store"
import { formatBookmark } from "@/lib/bookmark"
import { getWork } from "@/lib/works"
import { noteHref } from "@/lib/notes"
import type { Note } from "@/lib/types"

export function NoteCard({ note, active = true, showWork = false, onChange }: { note: Note; active?: boolean; showWork?: boolean; onChange?: (message: string) => void }) {
  const { editNote, trashNote, restoreNote } = useStore()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(note.text)
  const article = useRef<HTMLElement>(null)
  const editor = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (window.location.hash === `#note-${encodeURIComponent(note.id)}`) {
      article.current?.scrollIntoView({ block: "center" }); article.current?.focus({ preventScroll: true })
    }
  }, [note.id, active])
  if (!active) return null
  function beginEdit() { setDraft(note.text); setEditing(true); requestAnimationFrame(() => editor.current?.focus()) }
  return <article id={`note-${note.id}`} ref={article} tabIndex={-1} className="note-card">
    <p className="note-meta">{showWork && <>{getWork(note.workId)?.title ?? "Произведение"} · </>}{formatBookmark(note.bookmark)}</p>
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
      <p className="note-text">{note.text}</p>
      <div className="note-actions">
        {note.deletedAt ? <button type="button" onClick={() => { restoreNote(note.id); onChange?.("Запись восстановлена.") }}>Восстановить запись</button> : <>
          <button type="button" onClick={beginEdit}>Изменить запись</button>
          <button type="button" onClick={() => { trashNote(note.id); onChange?.("Запись перемещена в корзину. Её можно восстановить.") }}>В корзину</button>
        </>}
        {showWork && !note.deletedAt && <Link href={noteHref(note)}>Открыть в произведении</Link>}
      </div>
    </>}
  </article>
}
