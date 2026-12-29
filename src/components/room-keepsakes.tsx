"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowRight, ChevronLeft, ChevronRight, Plus, X } from "lucide-react"
import { formatBookmark } from "@/lib/bookmark"
import { noteHref, noteLabel } from "@/lib/notes"
import { letterStage, roomMemories } from "@/lib/room-keepsakes"
import { kindName } from "@/lib/story-links"
import { useStore } from "@/lib/store"
import { souvenirNames, type Note, type Souvenir, type Work } from "@/lib/types"
import { getWork, works } from "@/lib/works"
import { RoomLetters } from "./room-letters"

export type RoomView = { section: "memories" | "souvenirs" | "letters"; id?: string }
type Art = Souvenir | "album" | "letter"
const objects = Object.keys(souvenirNames) as Souvenir[]
const failed = "Не удалось сохранить изменения в браузере. Проверьте свободное место."

function ObjectArt({ name }: { name: Art }) {
  return <span className="keepsake-art" data-art={name} aria-hidden="true" />
}

function PickObject({ choice, select }: { choice: Souvenir; select: (value: Souvenir) => void }) {
  return <fieldset className="keepsake-pick">
    <legend>Какой предмет оставить на столе?</legend>
    <div>{objects.map(kind => <button type="button" key={kind} aria-pressed={choice === kind} onClick={() => select(kind)}>
      <ObjectArt name={kind} />{souvenirNames[kind]}
    </button>)}</div>
  </fieldset>
}

function NewMemory({ library, pinned, done }: { library: Work[]; pinned: boolean; done: () => void }) {
  const { addNote, getProgress } = useStore()
  const [id, select] = useState(library[0].id)
  const [drafts, edit] = useState<Record<string, string>>({})
  const [choice, choose] = useState<Souvenir>("lantern")
  const [error, warn] = useState(false)
  const { bookmark } = getProgress(id)
  const text = drafts[id] ?? ""
  return <form onSubmit={event => {
    event.preventDefault()
    const souvenir = pinned ? { kind: choice, placedAt: new Date().toISOString() } : undefined
    if (!addNote(id, bookmark, text, "room", souvenir)) return warn(true)
    done()
  }}>
    <label htmlFor="memory-story">Из какой истории этот момент?</label>
    <select id="memory-story" value={id} onChange={event => select(event.target.value)}>
      {library.map(work => <option key={work.id} value={work.id}>{work.title} · {kindName[work.kind]}</option>)}
    </select>
    <p>{formatBookmark(bookmark)} · Запись останется в дневнике</p>
    <label htmlFor="memory-body">Что хочется запомнить?</label>
    <textarea id="memory-body" rows={3} required value={text}
      onChange={event => edit({ ...drafts, [id]: event.target.value })} />
    {pinned && <PickObject choice={choice} select={choose} />}
    {error && <p role="alert">{failed}</p>}
    <button className="desk-primary" type="submit" disabled={!text.trim()}>{pinned ? "Сохранить сувенир" : "Сохранить воспоминание"}</button>
  </form>
}

function Moment({ note, choosing, finish }: { note: Note; choosing: boolean; finish: (message: string) => void }) {
  const { setSouvenir } = useStore()
  const [choice, choose] = useState<Souvenir>(note.souvenir?.kind ?? "lantern")
  const [editing, edit] = useState(choosing)
  const [error, warn] = useState(false)
  const work = getWork(note.workId)
  const date = new Date(note.createdAt)
  function save(kind?: Souvenir) {
    if (!setSouvenir(note.id, kind ? { kind, placedAt: new Date().toISOString() } : undefined)) return warn(true)
    warn(false)
    edit(false)
    finish(kind ? "Сувенир на столе" : "Сувенир убран. Запись осталась в дневнике.")
  }
  return <>
    <article className="keepsake-page">
      {note.souvenir && <ObjectArt name={note.souvenir.kind} />}
      <p>{[work && kindName[work.kind], noteLabel(note), Number.isFinite(date.getTime()) &&
        date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" }).replace(/\s*г\.$/u, "")].filter(Boolean).join(" · ")}</p>
      <h3>{work?.title ?? "Из дневника"}</h3>
      <blockquote>{note.text}</blockquote>
      <Link className="keepsake-link" href={work ? noteHref(note) : "/diary"} prefetch={false}>К записи <ArrowRight size={16} aria-hidden /></Link>
    </article>
    {error && <p role="alert">{failed}</p>}
    {editing ? <>
      <PickObject choice={choice} select={choose} />
      <button type="button" className="desk-primary" onClick={() => save(choice)}>Сохранить сувенир</button>
    </> : <div className="keepsake-tools">
      <button type="button" className="keepsake-link" onClick={() => edit(true)}>{note.souvenir ? "Сменить предмет" : "Оставить сувенир"}</button>
      {note.souvenir && <button type="button" className="keepsake-link" onClick={() => save()}>Убрать со стола</button>}
    </div>}
  </>
}

function Album({ notes, pins, library, view }: { notes: Note[]; pins: Note[]; library: Work[]; view: RoomView }) {
  const souvenirs = view.section === "souvenirs"
  const [mode, setMode] = useState<"read" | "pick" | "new">(souvenirs && (!pins.length || view.id) ? "pick" : "read")
  const [id, select] = useState(view.id)
  const [message, notify] = useState("")
  const pages = souvenirs && mode === "read" ? pins : notes
  const index = Math.max(0, pages.findIndex(note => note.id === id))
  const note = pages[index]
  const collection = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const active = collection.current?.querySelector('button[aria-pressed="true"]')
    active?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [note?.id, mode])
  function go(next: string | undefined, mode: "read" | "pick" | "new") {
    select(next)
    notify("")
    setMode(mode)
  }
  if (!notes.length || mode === "new") return <>
    {!notes.length && <p>Оставьте пару строк о сцене или герое.{souvenirs && " Выберите предмет, который будет напоминать об этом моменте."}</p>}
    <NewMemory library={library} pinned={souvenirs} done={() => {
      go(undefined, "read")
      notify(souvenirs ? "Сувенир на столе" : "Запись сохранена в дневнике")
    }} />
    {!!notes.length && <button type="button" className="keepsake-link" onClick={() => go(id, pins.length || !souvenirs ? "read" : "pick")}>Назад к записям</button>}
  </>
  return <>
    {message && <p className="keepsake-notice" role="status">{message}</p>}
    {mode === "pick" && <p>Выберите запись из дневника. Нажав на сувенир, вы вернётесь к ней.</p>}
    {souvenirs && mode === "read" && pins.length > 1 && <div ref={collection} className="keepsake-collection" role="group" aria-label="Мои сувениры">
      {pins.map((pin, i) => <button type="button" key={pin.id} aria-pressed={note.id === pin.id}
        aria-label={`${souvenirNames[pin.souvenir!.kind]} · ${getWork(pin.workId)?.title} · ${noteLabel(pin)} · ${i + 1}`}
        onClick={() => go(pin.id, "read")}>
        <ObjectArt name={pin.souvenir!.kind} /><span>{getWork(pin.workId)?.title}</span>
      </button>)}
    </div>}
    {pages.length > 1 && <div className="keepsake-turn">
      <button type="button" aria-label="Предыдущий момент" onClick={() => go(pages[(index + pages.length - 1) % pages.length].id, mode)}><ChevronLeft aria-hidden /></button>
      <select aria-label="Выбрать момент" value={note.id} onChange={event => go(event.target.value, mode)}>
        {pages.map((page, i) => <option key={page.id} value={page.id}>
          {i + 1} / {pages.length} · {getWork(page.workId)?.title ?? "Запись"} · {noteLabel(page)}
        </option>)}
      </select>
      <button type="button" aria-label="Следующий момент" onClick={() => go(pages[(index + 1) % pages.length].id, mode)}><ChevronRight aria-hidden /></button>
    </div>}
    {note && <Moment key={mode + note.id} note={note} choosing={mode === "pick"} finish={text => {
      go(note.id, "read")
      notify(text)
    }} />}
    <div className="keepsake-tools">
      {souvenirs && mode === "read" && <button className="keepsake-link" type="button" onClick={() => go(notes.find(n => !n.souvenir)?.id, "pick")}>
        <Plus size={17} aria-hidden />Из дневника
      </button>}
      <button className="keepsake-link" type="button" onClick={() => go(id, "new")}><Plus size={17} aria-hidden />Новая запись</button>
      {mode === "pick" && pins.length > 0 && <button className="keepsake-link" type="button" onClick={() => go(undefined, "read")}>К сувенирам</button>}
    </div>
  </>
}

const titles = { souvenirs: "Сувениры", memories: "Воспоминания", letters: "Письма" }

function DeskWindow({ view, close, children }: { view: RoomView; close: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
  }, [])
  return <dialog className="desk-dialog keepsake-window" ref={ref} aria-labelledby="keepsake-title" onClose={close}>
    <button type="button" className="desk-close" aria-label="Закрыть" onClick={() => ref.current?.close()}><X aria-hidden /></button>
    <p className="desk-label">Моя комната</p>
    <h2 id="keepsake-title">{titles[view.section]}</h2>
    {children}
  </dialog>
}

export function RoomKeepsakes({ shelf, view, open }: {
  shelf: Work[]; view: RoomView | null; open: (view: RoomView | null) => void
}) {
  const { state } = useStore()
  const notes = roomMemories(state.notes)
  const pins = roomMemories(state.notes, true)
  const books = shelf.filter(work => work.kind === "book")
  const letters = books.filter(work => state.progress[work.id]?.letter)
  const ready = letters.filter(work => letterStage(work, state.progress[work.id]) === "ready").length
  const library = [...shelf, ...works.filter(work => !shelf.includes(work))]
  const actions: { section: RoomView["section"]; art: Art; hint: string }[] = [
    { section: "souvenirs", art: pins[0]?.souvenir?.kind ?? "lantern", hint: pins.length ? "На столе · " + pins.length : "Выбрать предмет" },
    { section: "memories", art: "album", hint: notes.length ? "Записей · " + notes.length : "Записать момент" },
    { section: "letters", art: "letter", hint: ready ? "Можно открыть · " + ready : letters.length ? "Запечатано · " + letters.length : "Написать себе" },
  ]
  return <section className="keepsake-desk" aria-label="На моём столе">
    <div className="keepsake-row">
      {actions.map(({ section, art, hint }) => <button type="button" key={section} aria-haspopup="dialog" onClick={() => open({ section })}>
        <ObjectArt name={art} />
        <span><strong>{titles[section]}</strong><small>{hint}<ChevronRight size={15} aria-hidden /></small></span>
      </button>)}
    </div>
    {view && <DeskWindow view={view} close={() => open(null)}>
      {view.section === "letters" ? <RoomLetters books={library.filter(work => work.kind === "book")} initialId={view.id} />
        : <Album notes={notes} pins={pins} library={library} view={view} />}
      <p className="keepsake-local">Хранится только в этом браузере. На общем устройстве записи могут прочитать другие.</p>
    </DeskWindow>}
  </section>
}
