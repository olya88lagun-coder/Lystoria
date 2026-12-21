"use client"
import { useId, useState } from "react"
import { useStore } from "@/lib/store"
import { selectNotes } from "@/lib/notes"
import { NoteCard } from "./note-card"

export function NotesList({ workId, active = true }: { workId?: string; active?: boolean }) {
  const { state, ready } = useStore()
  const [query, setQuery] = useState("")
  const [trash, setTrash] = useState(false)
  const [notice, setNotice] = useState("")
  const searchId = useId()
  const notes = selectNotes(state.notes, { workId, query, trash })
  const count = selectNotes(state.notes, { workId, trash: true }).length
  return <section className="notes-manager" aria-label={workId ? "Записи к произведению" : "Все личные записи"}>
    <div className="notes-toolbar"><div className="notes-search"><label htmlFor={searchId}>Поиск по записям</label><input id={searchId} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Слова, название или глава" /></div>
      <div className="notes-views" role="group" aria-label="Какие записи показать"><button type="button" aria-pressed={!trash} onClick={() => { setTrash(false); setNotice("") }}>Записи</button><button type="button" aria-pressed={trash} onClick={() => { setTrash(true); setNotice("") }}>Корзина ({count})</button></div>
    </div>
    {trash && <p className="note-hint">Записи в корзине остаются в этом браузере. Их можно восстановить.</p>}
    {notice && <p className="notes-notice" role="status">{notice}</p>}
    {!ready ? <p role="status">Открываем записи…</p> : notes.length ? <div className="notes-cards">{notes.map(note => <NoteCard key={note.id} active={active} note={note} showWork={!workId} onChange={setNotice} />)}</div> :
      <p className="notes-empty">{query.trim() ? "Ничего не найдено. Попробуйте другое слово." : trash ? "В корзине пока нет записей." : "Пока нет записей. Сохраните первую мысль о произведении."}</p>}
  </section>
}
