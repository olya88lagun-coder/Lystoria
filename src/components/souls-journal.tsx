"use client"

import { memo, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { ArrowUpRight, Bookmark as Ribbon, ChevronDown, Feather, Heart, Quote } from "lucide-react"
import { soulsChapterCount } from "@/lib/souls-chapters"
import {
  chapterLabel, heroHeading, heroReply, impressions, journalText, prompts, quotation, resolveItem, savedKeys, savedSnapshot,
  subscribeSaved, toggleSaved, views, workId, type Mode, type SavedItem, type SaveRef,
} from "@/lib/souls-journal"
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
    <button type="button" className="souls-save" aria-pressed={saved} title={label}
      aria-label={`${label}: ${item.title}`} onClick={() => {
        try {
          toggleSaved(`${item.kind}:${item.id}`)
          setError(false)
        } catch { setError(true) }
      }}>
      <Icon size={19} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
    </button>
    {error && <small role="alert" className="souls-save-error">Не удалось сохранить изменение в этом браузере.</small>}
  </>
}

export function SoulsSave({ kind, id, chapter }: SaveRef) {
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
      return <details key={title} className="souls-journal-fold">
        <FoldTitle count={group.length}>{title}</FoldTitle>
        {group.length ? <ul className="souls-album">{group.map(item =>
          <li key={`${item.kind}:${item.id}`} data-kind={item.kind}>
            <button type="button" className="souls-album-open" onClick={() => openReadingView(views[item.kind], item.id)}>
              {item.src && <img src={mediaUrl(item.src)} alt="" loading="lazy" />}
              <span>{item.title} <ArrowUpRight size={16} aria-hidden="true" /></span>
              <small>{chapterLabel(item.chapter)}</small>
            </button>
            <SaveButton item={item} saved />
          </li>
        )}</ul> : <p className="souls-journal-hint">{portraits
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

function Heroes({ data, bookmark, notes }: Position & { notes: Note[] }) {
  const { ready, addNote } = useStore()
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const people = data?.workId === workId && data.depth ? data.unlocked.characters.filter(person =>
    person.unlockedAt.kind === "chapter" && isUnlocked(person.unlockedAt, bookmark)) : []
  const replies = notes.flatMap(note => {
    if (note.deletedAt || note.bookmark.kind !== "chapter") return []
    const person = people.find(item => heroReply(note.text, item.name))
    return person ? [{ note, person, text: heroReply(note.text, person.name)! }] : []
  }).sort((a, b) => a.note.createdAt.localeCompare(b.note.createdAt))
  const current = (data?.soulsFocus ?? []).filter(page => page.chapter === chapter).flatMap(page => page.people)
  const narratorReplies = notes.flatMap(note => {
    if (note.deletedAt || note.bookmark.kind !== "chapter") return []
    const text = heroReply(note.text, "Рассказчик")
    return text ? [{ note, person: { id: "narrator", name: "Рассказчик", portrait: undefined }, text }] : []
  })
  const cast = [
    ...people.filter(person => current.includes(person.id) || replies.some(item => item.person.id === person.id)),
    ...(chapter ? [{ id: "narrator", name: "Рассказчик", portrait: undefined }] : []),
  ]
  const history = [...replies, ...narratorReplies].sort((a, b) => a.note.createdAt.localeCompare(b.note.createdAt))
  const latest = history.at(-1)?.person.id
  const [picked, setPicked] = useState<string>()
  const [draft, setDraft] = useState("")
  const [writing, setWriting] = useState(false)
  const selected = cast.find(person => person.id === picked) ?? cast.find(person => person.id === latest) ?? cast[0]
  if (!chapter || !selected) return <section className="souls-heroes" aria-label="Я и герои">
    <h3>Я и герои</h3>
    <p>Герои появятся здесь после первой прочитанной главы. Потом можно вернуться к прежней записи и передумать.</p>
  </section>
  const story = history.filter(item => item.person.id === selected.id)
  const question = data?.soulsFocus?.flatMap(focus => focus.views ?? []).findLast(view => view.id === selected.id)?.question
    ?? (selected.id === "narrator" ? "Что рассказчик показывает крупно, а что оставляет неназванным?" : "Как я отношусь к этому герою?")
  return <section className="souls-heroes" aria-label="Я и герои">
    <h3>Я и герои</h3>
    <div className="souls-heroes-cast" role="group" aria-label="Герои">
      {cast.map(person => <button key={person.id} type="button" aria-pressed={person.id === selected.id}
        onClick={() => { setPicked(person.id); setWriting(false); setDraft("") }}>
        {person.portrait?.imageSrc && <img src={mediaUrl(person.portrait.imageSrc)} alt="" />}
        <span>{person.name}</span>
      </button>)}
    </div>
    <div className="souls-heroes-story">
      {selected.portrait?.imageSrc && <img src={mediaUrl(selected.portrait.imageSrc)} alt="" />}
      <div>
        <p className="souls-heroes-name">{selected.name}</p>
        {story.map(({ note, text }) => {
          const mark = note.bookmark
          return mark.kind === "chapter" && <article key={note.id}>
          <small>{chapterLabel(mark.index)}</small>
          <p>{text}</p>
          <button type="button" className="souls-link" onClick={() => openReadingView("confusion", String(mark.index))}>
            Разбор главы <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </article>
        })}
        <button type="button" className="souls-link" aria-expanded={writing} onClick={() => setWriting(!writing)}>
          <Feather size={16} aria-hidden="true" />Записать своё отношение
        </button>
        {writing && <form className="souls-journal-editor" onSubmit={event => {
          event.preventDefault()
          if (!draft.trim() || !ready) return
          addNote(workId, bookmark, `${heroHeading(selected.name, question)}\n\n${draft.trim()}`)
          setDraft("")
          setWriting(false)
        }}>
          <label>{question}
            <textarea rows={3} value={draft} onChange={event => setDraft(event.target.value)} />
          </label>
          <div className="souls-journal-actions">
            <button type="submit" className="souls-action" disabled={!ready || !draft.trim()}>Сохранить запись</button>
            <button type="button" className="souls-link" onClick={() => setWriting(false)}>Закрыть</button>
          </div>
        </form>}
      </div>
    </div>
  </section>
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

  return <details className="souls-journal-fold" ref={archive}>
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
    {!matches.length && <p className="souls-journal-hint">{query.trim() ? "Ничего не найдено."
      : view === "trash" ? "Корзина пуста." : view === "quotes" ? "Здесь появятся ваши цитаты."
        : "Здесь появятся ваши заметки и ответы на вопросы по главам."}</p>}
    {matches.map(note => <NoteCard key={note.id} note={note} onChange={setNotice}>
      <EntryText text={note.text} />
    </NoteCard>)}
  </details>
})

export function SoulsJournal({ data, tools, bookmark }: Position & { tools: ReactNode }) {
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

  return <div className="souls-journal">
    <header className="souls-journal-front">
      <div>
        <p className="souls-kicker">{chapterLabel(chapter)}</p>
        <h2>Мой дневник</h2>
        <div className="souls-journal-actions">
          <button type="button" className="souls-action" aria-expanded={mode === "note"} onClick={() => compose("note")}>
            <Feather size={17} aria-hidden="true" />{drafts[`${chapter}:note`] ? "Продолжить запись" : "Новая запись"}
          </button>
          <button type="button" className="souls-link" aria-expanded={mode === "quote"} onClick={() => compose("quote")}>
            <Quote size={16} aria-hidden="true" />Записать цитату
          </button>
        </div>
        <small>Записи хранятся только в этом браузере.</small>
      </div>
      {quote?.bookmark.kind === "chapter" ? <figure className="souls-journal-excerpt">
        <blockquote>{quotation(quote.text)?.words}</blockquote>
        <figcaption>Моя цитата · {chapterLabel(quote.bookmark.index)}</figcaption>
      </figure> : !first && <p className="souls-journal-excerpt">{chapter
        ? "Чью сторону мне хочется принять в этой главе?" : "С какой мыслью я открываю поэму?"}</p>}
    </header>

    {first && <section className="souls-impressions">
      <h3>Как менялся мой взгляд</h3>
      <div className="souls-impressions-pair">
        {[first, last].map((entry, index) => entry && <div key={entry.id}>
          <small>{index ? "Последнее впечатление" : "Первое впечатление"} · {chapterLabel(entry.chapter)}</small>
          <p>{entry.text}</p>
        </div>)}
      </div>
      <p className="souls-journal-hint">Вернитесь к первой записи. Вы всё ещё так думаете?</p>
      <button type="button" className="souls-link" aria-expanded={mode === "change"} onClick={() => compose("change")}>
        <Feather size={16} aria-hidden="true" />Записать, что изменилось
      </button>
    </section>}

    {chapter === soulsChapterCount && <section className="souls-impressions">
      <h3>Мой итог</h3>
      <p>{summary ?? prompts.ending}</p>
      <button type="button" className="souls-link" aria-expanded={mode === "ending"} onClick={() => compose("ending")}>
        {summary ? "Добавить послесловие" : "Написать итог"}
      </button>
    </section>}

    {mode && <form className="souls-journal-editor" onSubmit={event => {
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
      <div className="souls-journal-actions">
        <button type="submit" className="souls-action" disabled={!ready || !draft.trim()}>
          {mode === "quote" ? "Сохранить цитату" : "Сохранить запись"}
        </button>
        <button type="button" className="souls-link" onClick={() => setWriting(undefined)}>Закрыть</button>
      </div>
    </form>}
    {notice && <p role="status">{notice}</p>}

    <Heroes data={data} bookmark={bookmark} notes={notes} />
    {ready ? <Records key={chapter} notes={notes} /> : <p role="status">Открываем записи…</p>}
    <Collection data={data} bookmark={bookmark} />
    <PersonalBookQuotes key={`txt:${chapter}`} workId={workId} bookmark={bookmark} />
    {tools}
  </div>
}
