"use client"
import { useId, useState, type ReactNode } from "react"
import { useStore } from "@/lib/store"
import { selectNotes } from "@/lib/notes"
import type { Note } from "@/lib/types"
import { NoteCard } from "./note-card"

export function NotesList({ workId, throughChapter, active = true, compact = false, renderCard }: {
  throughChapter?: number
  active?: boolean
  workId?: string
  compact?: boolean
  renderCard?: (note: Note, onChange: (message: string) => void) => ReactNode
}) {
  const { state, ready } = useStore()
  const [query, setQuery] = useState("")
  const [trash, setTrash] = useState(false)
  const [notice, setNotice] = useState("")
  const searchId = useId()
  const available = throughChapter === undefined ? state.notes : state.notes.filter(note =>
    note.bookmark.kind !== "chapter" || note.bookmark.index <= throughChapter)
  const notes = selectNotes(available, { workId, query, trash })
  const count = selectNotes(available, { workId, trash: true }).length
  const toolbar = <div className="notes-toolbar"><div className="notes-search"><label htmlFor={searchId}>Поиск по записям</label><input id={searchId} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={compact ? "Найти…" : "Слова, название или глава"} /></div>
      <div className="notes-views" role="group" aria-label="Какие записи показать"><button type="button" aria-pressed={!trash} onClick={() => { setTrash(false); setNotice("") }}>Записи</button><button type="button" aria-pressed={trash} onClick={() => { setTrash(true); setNotice("") }}>Корзина ({count})</button></div>
    </div>
  return <section className="notes-manager" aria-label={workId ? "Записи к произведению" : "Все личные записи"}>
    {compact ? <details className="journal-search">
      <summary>{trash ? `Корзина (${count})` : query.trim() ? `Поиск: ${query}` : "Поиск и корзина"}</summary>
      {toolbar}
    </details> : toolbar}
    {trash && <p className="note-hint">Записи в корзине остаются в этом браузере. Их можно восстановить.</p>}
    {notice && <p className="notes-notice" role="status">{notice}</p>}
    {!ready ? <p role="status">Открываем записи…</p> : notes.length ? <div className="notes-cards">{notes.map(note =>
      renderCard ? renderCard(note, setNotice) : <NoteCard active={active} key={note.id} note={note} showWork={!workId} onChange={setNotice} />
    )}</div> :
      <p className="notes-empty">{query.trim() ? "Ничего не найдено. Попробуйте другое слово." : trash ? "В корзине пока нет записей." : "Пока нет записей. Сохраните первую мысль о произведении."}</p>}
  </section>
}
