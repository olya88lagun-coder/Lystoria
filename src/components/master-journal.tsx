"use client"

import { useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { ArrowUpRight, Bookmark as Ribbon, Feather, Quote } from "lucide-react"
import { isUnlocked } from "@/lib/bookmark"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import type { Bookmark, Note } from "@/lib/types"
import { useWorkWorld } from "@/lib/work-world-context"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { NoteCard } from "./note-card"
import { NotesList } from "./notes-list"
import { PersonalBookQuotes } from "./personal-book-quotes"
import { openReadingView } from "./reading-screens"

const workId = "master-and-margarita"
const storageKey = `lystoria:${workId}:keepsakes:v1`
const kinds = {
  portrait: { label: "Герой", view: "cast" },
  art: { label: "Иллюстрация", view: "atlas" },
  scene: { label: "Разбор", view: "scenes" },
} as const
type Keepsake = { kind: keyof typeof kinds; id: string; title: string; src?: string; chapter: number }

// Store references only. Never accept an image, title or access boundary from localStorage.
const empty = new Set<string>()
let cache = { raw: null as string | null, keys: empty }
function readKeys() {
  const raw = window.localStorage.getItem(storageKey)
  if (raw === cache.raw) return cache.keys
  let items: unknown
  try { items = raw && JSON.parse(raw) } catch { items = null }
  const keys = new Set<string>()
  if (Array.isArray(items)) {
    for (const key of items) {
      if (typeof key === "string" && /^(?:(?:art|portrait):[a-z0-9-]{1,100}|scene:(?:[1-9]|[12]\d|3[0-3]))$/.test(key)) {
        keys.add(key)
      }
    }
  }
  cache = { raw, keys }
  return keys
}
function snapshot() {
  try { return readKeys() } catch { return empty }
}

// A storage event reaches other tabs, but not the button's own document.
const listeners = new Set<() => void>()
function notify() { listeners.forEach(listener => listener()) }
function onStorage(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) notify()
}
function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) window.removeEventListener("storage", onStorage)
  }
}

function resolveItem(key: string, data: WorldClientPayload | undefined, bookmark: Bookmark): Keepsake | undefined {
  if (!data?.depth || data.workId !== workId || bookmark.kind !== "chapter") return
  const [kind, id] = key.split(":")
  if (kind === "scene") {
    const leaf = data.leaves?.find(item => String(item.chapter) === id)
    if (!leaf || leaf.chapter > bookmark.index) return
    const place = data.unlocked.places.find(item => item.id === leaf.placeId)
    if (!place || !isUnlocked(place.unlockedAt, bookmark)) return
    return { kind, id, chapter: leaf.chapter, title: leaf.title, src: place.imageSrc }
  }
  if (kind === "portrait") {
    const person = data.unlocked.characters.find(item => item.id === id)
    if (person?.unlockedAt.kind === "chapter" && isUnlocked(person.unlockedAt, bookmark)) {
      return { kind, id, chapter: person.unlockedAt.index, title: person.name, src: person.portrait?.imageSrc }
    }
  }
  if (kind === "art") {
    const place = data.unlocked.places.find(item => item.id === id)
    if (place?.unlockedAt.kind === "chapter" && isUnlocked(place.unlockedAt, bookmark)) {
      return { kind, id, chapter: place.unlockedAt.index, title: place.name, src: place.imageSrc }
    }
  }
}

export function SaveKeepsake(props: Keepsake) {
  const { ready, getProgress } = useStore()
  return ready ? <KeepsakeButton {...props} bookmark={getProgress(workId).bookmark} /> : null
}

function KeepsakeButton({ kind, id, title, src, chapter, bookmark }: Keepsake & { bookmark: Bookmark }) {
  const { ready, payload } = useWorkWorld()
  const [error, setError] = useState(false)
  const key = `${kind}:${id}`
  const saved = useSyncExternalStore(subscribe, () => snapshot().has(key), () => false)
  const item = resolveItem(key, payload ?? undefined, bookmark)
  if (!ready || !item || item.id !== id || item.chapter !== chapter ||
    title !== item.title || (src && src !== item.src)) return null

  function toggle() {
    try {
      const keys = new Set(readKeys())
      if (!keys.delete(key)) keys.add(key)
      window.localStorage.setItem(storageKey, JSON.stringify([...keys]))
      setError(false)
      notify()
    } catch { setError(true) }
  }
  const label = saved ? "Убрать из дневника" : "Сохранить в дневник"
  return <>
    <button type="button" className="journal-save" onClick={toggle} aria-pressed={saved}
      title={label} aria-label={`${label}: ${title}`}>
      <Ribbon size={19} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
    </button>
    {error && <small role="alert" className="journal-error">Браузер не сохранил изменение.</small>}
  </>
}

function Collection({ data, bookmark }: { data?: WorldClientPayload; bookmark: Bookmark }) {
  const keys = useSyncExternalStore(subscribe, snapshot, () => empty)
  const [all, setAll] = useState(false)
  const items = [...keys].reverse().map(key => resolveItem(key, data, bookmark)).filter(item => item !== undefined)
  if (!items.length) return null
  return <section className="journal-collection" aria-label="Сохранённые материалы">
    <header>
      <h3>Моя коллекция</h3>
      {items.length > 4 && <button type="button" className="reading-link" aria-expanded={all} onClick={() => setAll(!all)}>
        {all ? "Свернуть" : `Показать все · ${items.length}`}
      </button>}
    </header>
    <ul>{(all ? items : items.slice(0, 4)).map(item => <li key={`${item.kind}:${item.id}`} data-kind={item.kind}>
      <button type="button" className="journal-open" onClick={() => openReadingView(kinds[item.kind].view, item.id)}>
        {item.src && <img src={mediaUrl(item.src)} loading="lazy" alt="" />}
        <small>{kinds[item.kind].label} · {chapterLabel(item.chapter)}</small>
        <span>{item.title}<ArrowUpRight size={17} aria-hidden="true" /></span>
      </button>
      <SaveKeepsake {...item} />
    </li>)}</ul>
  </section>
}

function chapterLabel(index: number) {
  return index === 33 ? "Эпилог" : index ? `Глава ${index}` : "До первой главы"
}

const prompts = {
  note: "Что хочется запомнить?",
  quote: "Какие слова хочется сохранить?",
  change: "Как изменилось моё мнение?",
  ending: "Что останется со мной после этой книги?",
}
type Mode = keyof typeof prompts
const ending = "Мой итог"

// Existing TXT quotations and reading replies stay ordinary, editable notes.
function quotation(text: string) {
  const match = /^(?:(Цитата из «[^\n]+»)\n\n)?(«[\s\S]+?»)(?:\n\n(Моя мысль: [\s\S]+))?$/.exec(text)
  return match && { source: match[1], words: match[2], comment: match[3] }
}

function impression(note: Note, data?: WorldClientPayload) {
  const split = note.text.indexOf("\n\n")
  const chapter = note.bookmark.kind === "chapter" ? note.bookmark.index : 0
  if (split < 1) return { chapter, text: note.text }
  const heading = note.text.slice(0, split)
  const reply = heading === prompts.change || heading === ending ||
    data?.leaves?.some(leaf => leaf.chapter === chapter && (leaf.question === heading || leaf.task === heading)) ||
    (data?.reflection?.chapter === chapter && data.reflection.question === heading) ||
    (!chapter && heading === "Вы бы захотели узнать своё будущее?")
  return { chapter, text: reply ? note.text.slice(split + 2) : note.text }
}

function JournalText({ text }: { text: string }) {
  const quote = quotation(text)
  if (!quote) return <p className="note-text">{text}</p>
  return <figure className="journal-quote">
    <blockquote>{quote.words}</blockquote>
    {quote.source && <figcaption>{quote.source}</figcaption>}
    {quote.comment && <p className="note-text">{quote.comment}</p>}
  </figure>
}

export function MasterJournal({ tools, data }: { tools: ReactNode; data?: WorldClientPayload }) {
  const { getProgress, state, ready, addNote } = useStore()
  const { bookmark } = getProgress(workId)
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const editor = useRef<HTMLTextAreaElement>(null)
  const [writing, setWriting] = useState<{ mode: Mode; chapter: number }>()
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState("")
  const mode = writing?.chapter === chapter ? writing.mode : undefined
  const draftKey = `${chapter}:${mode}`
  const draft = drafts[draftKey] ?? ""
  const { favorite, first, last, summary } = useMemo(() => {
    const notes = state.notes.filter(note => note.workId === workId && !note.deletedAt && isUnlocked(note.bookmark, bookmark))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const thoughts = notes.filter(note => !quotation(note.text) && !note.text.startsWith("Проверка понимания «") &&
      !note.text.includes("\n\nОпора: своё издание,") && !note.text.startsWith(`${ending}\n\n`))
    return {
      favorite: notes.find(note => quotation(note.text)),
      first: thoughts.at(-1),
      last: thoughts[0],
      summary: notes.find(note => note.text.startsWith(`${ending}\n\n`) &&
        note.bookmark.kind === "chapter" && note.bookmark.index === 33),
    }
  }, [state.notes, bookmark])
  const latest = last && impression(last, data)
  const quote = favorite && quotation(favorite.text)
  const single = first && first === last && !quote

  function compose(next: Mode) {
    setNotice("")
    setWriting(mode === next ? undefined : { mode: next, chapter })
    if (mode !== next) requestAnimationFrame(() => editor.current?.focus())
  }

  const changeButton = <button type="button" className="reading-link" aria-expanded={mode === "change"} onClick={() => compose("change")}>
    <Feather size={16} />Записать, что изменилось
  </button>

  return <div className="master-journal">
    <header className="journal-front">
      <div>
        <p className="edition-kicker">Личное пространство</p>
        <h2>Мой дневник</h2>
        <div className="journal-actions">
          <button type="button" className="edition-action" aria-expanded={mode === "note"} onClick={() => compose("note")}>
            <Feather size={17} />{mode === "note" ? "Свернуть" : drafts[`${chapter}:note`] ? "Продолжить запись" : "Новая запись"}
          </button>
          <button type="button" className="reading-link" aria-expanded={mode === "quote"} onClick={() => compose("quote")}>
            <Quote size={16} />Записать цитату
          </button>
        </div>
        <small>Сохраняется только в этом браузере</small>
        {single && changeButton}
      </div>
      <figure className="journal-page">
        <img src={mediaUrl(`/places/${workId}/header-1536.webp`)} alt="" loading="lazy" />
        {quote ? <><blockquote>{quote.words}</blockquote><figcaption>Моя цитата · {chapterLabel(favorite.bookmark.kind === "chapter" ? favorite.bookmark.index : 0)}</figcaption></>
          : latest ? <><p>{latest.text}</p><figcaption>{single ? "Первое впечатление" : "Моя запись"} · {chapterLabel(latest.chapter)}</figcaption></>
          : <p>{chapter ? "Что мне запомнилось больше всего?" : "С какой мыслью я открываю эту книгу?"}</p>}
      </figure>
    </header>
    {mode && <form className="edition-draft" onSubmit={event => {
      event.preventDefault()
      const text = draft.trim()
      if (!text || !ready) return
      const heading = mode === "change" ? prompts.change : mode === "ending" ? ending : ""
      addNote(workId, bookmark, heading ? `${heading}\n\n${text}` : mode === "quote" && !quotation(text) ? `«${text}»` : text)
      setDrafts({ ...drafts, [draftKey]: "" })
      setWriting(undefined)
      setNotice("Запись сохранена в этом браузере.")
    }}>
      <label>{prompts[mode]} <small>· {chapterLabel(chapter)}</small>
        <textarea ref={editor} rows={4} value={draft} onChange={e => setDrafts({ ...drafts, [draftKey]: e.target.value })} />
      </label>
      <div className="journal-actions">
        <button className="edition-action" disabled={!ready || !draft.trim()}>{mode === "quote" ? "Сохранить цитату" : "Сохранить запись"}</button>
        <button type="button" className="reading-link" onClick={() => setWriting(undefined)}>Закрыть</button>
      </div>
    </form>}
    {notice && <p role="status">{notice}</p>}

    {((first && !single) || chapter === 33) && <section className="journal-memories" aria-label="Воспоминания">
      {first && !single && <div>
        <h3>Как менялся мой взгляд</h3>
        <div className="journal-pair">
          {(first === last ? [first] : [first, last]).map((note, i) => {
            const entry = impression(note, data)
            return <div key={note.id}>
              <small>{i ? "Последнее впечатление" : "Первое впечатление"} · {chapterLabel(entry.chapter)}</small>
              <p>{entry.text}</p>
            </div>
          })}
        </div>
        {changeButton}
      </div>}
      {chapter === 33 && <div className="journal-ending">
        <h3>{ending}</h3>
        <p>{summary ? impression(summary).text : prompts.ending}</p>
        <button type="button" className="reading-link" aria-expanded={mode === "ending"} onClick={() => compose("ending")}>
          <Feather size={16} />{summary ? "Добавить послесловие" : "Написать итог"}
        </button>
      </div>}
    </section>}

    <Collection data={data} bookmark={bookmark} />
    <div className="journal-records">
      <h3>Мои записи</h3>
      <NotesList workId={workId} compact renderCard={(note, onChange) => {
        const later = !isUnlocked(note.bookmark, bookmark)
        const entry = note.bookmark.kind === "chapter" && note.bookmark.index === 33
          ? { ...note, bookmark: { ...note.bookmark, label: "Эпилог" } } : note
        return <NoteCard key={`${note.id}:${later ? chapter : "open"}`} initiallyConcealed={later} note={entry} onChange={onChange}>
          <JournalText text={note.text} />
        </NoteCard>
      }} />
    </div>
    <PersonalBookQuotes workId={workId} bookmark={bookmark} epilogue={chapter === 33} />
    {tools}
  </div>
}
