"use client"

import { memo, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { ArrowUpRight, Bookmark as Ribbon, ChevronDown, Feather, Heart, Quote } from "lucide-react"
import { annaChapterCount } from "@/lib/anna-chapters"
import {
  chapterLabel, impressions, journalText, prompts, quotation, resolveItem, savedKeys, savedSnapshot,
  subscribeSaved, toggleSaved, views, workId, type Mode, type SavedItem, type SaveRef,
} from "@/lib/anna-journal"
import { isUnlocked } from "@/lib/bookmark"
import { mediaUrl } from "@/lib/media-url"
import { selectNotes } from "@/lib/notes"
import { useStore } from "@/lib/store"
import type { Bookmark, Note } from "@/lib/types"
import { useWorkWorld } from "@/lib/work-world-context"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { NoteCard } from "./note-card"
import { PersonalBookQuotes } from "./personal-book-quotes"
import { openReadingView } from "./reading-screens"

type Position = { data?: WorldClientPayload; bookmark: Bookmark }

function useSaved() {
  const raw = useSyncExternalStore(subscribeSaved, savedSnapshot, () => null)
  return useMemo(() => savedKeys(raw), [raw])
}

function SaveButton({ item, saved }: { item: SavedItem; saved: boolean }) {
  const [error, setError] = useState(false)
  const Icon = item.kind === "character" ? Heart : Ribbon
  const label = item.kind === "character"
    ? saved ? "Убрать из любимых героев" : "Добавить в любимые герои"
    : saved ? "Убрать из дневника" : "Сохранить в дневник"
  return <>
    <button type="button" className="anna-save" aria-pressed={saved} title={label}
      aria-label={`${label}: ${item.title}`} onClick={() => {
        try {
          toggleSaved(`${item.kind}:${item.id}`)
          setError(false)
        } catch { setError(true) }
      }}>
      <Icon size={19} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
    </button>
    {error && <small role="alert" className="anna-save-error">Не удалось сохранить изменение в этом браузере.</small>}
  </>
}

export function AnnaSave({ kind, id, chapter }: SaveRef) {
  const { ready, getProgress } = useStore()
  const world = useWorkWorld()
  const keys = useSaved()
  if (!ready || !world.ready) return null
  const key = `${kind}:${id}`
  const item = resolveItem(key, world.payload, getProgress(workId).bookmark)
  if (!item || item.chapter !== chapter) return null
  return <SaveButton key={key} item={item} saved={keys.has(key)} />
}

function FoldTitle({ children, count }: { children: ReactNode; count?: number }) {
  return <summary>
    <span>{children}</span>
    {count !== undefined && <small>{count}</small>}
    <ChevronDown size={18} aria-hidden="true" />
  </summary>
}

function Collection({ data, bookmark }: Position) {
  const keys = useSaved()
  const items = [...keys].reverse().map(key => resolveItem(key, data, bookmark)).filter(item => item !== undefined)
  if (data?.workId !== workId || !data.depth) return null
  return <>
    {["Любимые герои", "Сохранённые иллюстрации"].map((title, index) => {
      const portraits = index === 0
      const group = items.filter(item => (item.kind === "character") === portraits)
      return <details key={title} className="anna-journal-fold">
        <FoldTitle count={group.length}>{title}</FoldTitle>
        {group.length ? <ul className="anna-album">{group.map(item =>
          <li key={`${item.kind}:${item.id}`} data-kind={item.kind}>
            <button type="button" className="anna-album-open" onClick={() => openReadingView(views[item.kind], item.id)}>
              {item.src && <img src={mediaUrl(item.src)} alt="" loading="lazy" />}
              <span>{item.title} <ArrowUpRight size={16} aria-hidden="true" /></span>
              <small>{chapterLabel(item.chapter)}</small>
            </button>
            <SaveButton item={item} saved />
          </li>
        )}</ul> : <p className="anna-journal-hint">{portraits
          ? "Нажмите на сердечко у портрета, чтобы добавить героя сюда."
          : "Нажмите на закладку у сцены или места, чтобы сохранить иллюстрацию."}</p>}
      </details>
    })}
  </>
}

function EntryText({ text }: { text: string }) {
  const quote = quotation(text)
  if (!quote) return <p className="note-text">{text}</p>
  return <figure>
    <blockquote>{quote.words}</blockquote>
    {quote.source && <figcaption>{quote.source}</figcaption>}
    {quote.comment && <p className="note-text">{quote.comment}</p>}
  </figure>
}

const Records = memo(function Records({ notes }: { notes: Note[] }) {
  const archive = useRef<HTMLDetailsElement>(null)
  const [query, setQuery] = useState("")
  const [view, setView] = useState<"all" | "quotes" | "trash">("all")
  const [notice, setNotice] = useState("")
  const trashCount = notes.filter(note => note.deletedAt).length
  const matches = selectNotes(notes, { query, trash: view === "trash" })
    .filter(note => view !== "quotes" || quotation(note.text))

  // Links from the library land directly on the editable note inside this fold.
  useEffect(() => {
    const linked = notes.find(note => window.location.hash === `#note-${encodeURIComponent(note.id)}`)
    if (!linked) return
    const panel = archive.current
    const target = document.getElementById(`note-${linked.id}`)
    if (target && panel?.contains(target) && !panel.open) {
      panel.open = true
      target.scrollIntoView({ block: "center" })
      target.focus({ preventScroll: true })
    }
  }, [notes])

  return <details className="anna-journal-fold" ref={archive}>
    <FoldTitle count={notes.length - trashCount}>Мои записи и цитаты</FoldTitle>
    <div className="notes-toolbar">
      <label className="notes-search">Поиск по записям
        <input type="search" placeholder="Слова или глава" value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <div className="notes-views" role="group" aria-label="Какие записи показать">
        {(["all", "quotes", "trash"] as const).map(key =>
          <button key={key} type="button" aria-pressed={view === key} onClick={() => { setView(key); setNotice("") }}>
            {key === "all" ? "Все" : key === "quotes" ? "Цитаты" : `Корзина (${trashCount})`}
          </button>
        )}
      </div>
    </div>
    {notice && <p role="status">{notice}</p>}
    {!matches.length && <p className="anna-journal-hint">{query.trim() ? "Ничего не найдено."
      : view === "trash" ? "Корзина пуста." : view === "quotes" ? "Здесь появятся ваши цитаты."
        : "Здесь появятся ваши заметки и ответы на вопросы по главам."}</p>}
    {matches.map(note => <NoteCard key={note.id} note={note} onChange={setNotice}>
      <EntryText text={note.text} />
    </NoteCard>)}
  </details>
})

export function AnnaJournal({ data, tools, bookmark }: Position & { tools: ReactNode }) {
  const { state, ready, addNote } = useStore()
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const notes = useMemo(() => state.notes.flatMap(note => {
    if (note.workId !== workId || note.bookmark.kind !== "chapter" || !isUnlocked(note.bookmark, bookmark)) return []
    return [{ ...note, bookmark: { ...note.bookmark, label: chapterLabel(note.bookmark.index) } }]
  }), [state.notes, bookmark])
  const { first, last, quote, summary } = useMemo(() => impressions(notes, data), [notes, data])
  const editor = useRef<HTMLTextAreaElement>(null)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [writing, setWriting] = useState<{ chapter: number; mode: Mode }>()
  const [notice, setNotice] = useState("")
  const mode = writing?.chapter === chapter ? writing.mode : undefined
  const key = `${chapter}:${mode}`
  const draft = drafts[key] ?? ""

  function compose(next: Mode) {
    setNotice("")
    setWriting(mode === next ? undefined : { chapter, mode: next })
    if (mode !== next) requestAnimationFrame(() => editor.current?.focus())
  }

  return <div className="anna-journal">
    <header className="anna-journal-front">
      <div>
        <p className="anna-kicker">{chapterLabel(chapter)}</p>
        <h2>Мой дневник</h2>
        <div className="anna-journal-actions">
          <button type="button" className="anna-action" aria-expanded={mode === "note"} onClick={() => compose("note")}>
            <Feather size={17} aria-hidden="true" />{drafts[`${chapter}:note`] ? "Продолжить запись" : "Новая запись"}
          </button>
          <button type="button" className="anna-link" aria-expanded={mode === "quote"} onClick={() => compose("quote")}>
            <Quote size={16} aria-hidden="true" />Записать цитату
          </button>
        </div>
        <small>Записи хранятся только в этом браузере.</small>
      </div>
      {quote?.bookmark.kind === "chapter" ? <figure className="anna-journal-excerpt">
        <blockquote>{quotation(quote.text)?.words}</blockquote>
        <figcaption>Моя цитата · {chapterLabel(quote.bookmark.index)}</figcaption>
      </figure> : !first && <p className="anna-journal-excerpt">{chapter
        ? "Чью сторону мне хочется принять в этой главе?" : "С какой мыслью я открываю роман?"}</p>}
    </header>

    {first && <section className="anna-impressions">
      <h3>Как менялся мой взгляд</h3>
      <div className="anna-impressions-pair">
        {[first, last].map((entry, index) => entry && <div key={entry.id}>
          <small>{index ? "Последнее впечатление" : "Первое впечатление"} · {chapterLabel(entry.chapter)}</small>
          <p>{entry.text}</p>
        </div>)}
      </div>
      <p className="anna-journal-hint">Вернитесь к первой записи. Вы всё ещё так думаете?</p>
      <button type="button" className="anna-link" aria-expanded={mode === "change"} onClick={() => compose("change")}>
        <Feather size={16} aria-hidden="true" />Записать, что изменилось
      </button>
    </section>}

    {chapter === annaChapterCount && <section className="anna-impressions">
      <h3>Мой итог</h3>
      <p>{summary ?? prompts.ending}</p>
      <button type="button" className="anna-link" aria-expanded={mode === "ending"} onClick={() => compose("ending")}>
        {summary ? "Добавить послесловие" : "Написать итог"}
      </button>
    </section>}

    {mode && <form className="anna-journal-editor" onSubmit={event => {
      event.preventDefault()
      if (!draft.trim() || !ready) return
      addNote(workId, bookmark, journalText(mode, draft))
      setDrafts({ ...drafts, [key]: "" })
      setWriting(undefined)
      setNotice(mode === "quote" ? "Цитата сохранена." : "Запись сохранена.")
    }}>
      <label>{prompts[mode]} <small>· {chapterLabel(chapter)}</small>
        <textarea ref={editor} rows={4} value={draft} onChange={event => setDrafts({ ...drafts, [key]: event.target.value })} />
      </label>
      <div className="anna-journal-actions">
        <button type="submit" className="anna-action" disabled={!ready || !draft.trim()}>
          {mode === "quote" ? "Сохранить цитату" : "Сохранить запись"}
        </button>
        <button type="button" className="anna-link" onClick={() => setWriting(undefined)}>Закрыть</button>
      </div>
    </form>}
    {notice && <p role="status">{notice}</p>}

    {ready ? <Records key={chapter} notes={notes} /> : <p role="status">Открываем записи…</p>}
    <Collection data={data} bookmark={bookmark} />
    <PersonalBookQuotes key={`txt:${chapter}`} workId={workId} bookmark={bookmark} />
    {tools}
  </div>
}
