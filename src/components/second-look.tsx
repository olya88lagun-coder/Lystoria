"use client"

import { trackStory } from "@/lib/story-events"
import Link from "next/link"
import { useEffect, useId, useRef, useState } from "react"
import { createPortal, preload } from "react-dom"
import { ArrowRight, BookOpen, Clapperboard, Feather, X } from "lucide-react"
import { useAccess } from "@/lib/access-context"
import { mediaUrl } from "@/lib/media-url"
import {
  atFinalPage, filmSeen, meetingChapter, meetingRead, potterBook, potterFilm, savedMark, type Discovery,
} from "@/lib/second-look"
import { useStore } from "@/lib/store"
import type { Bookmark, Work } from "@/lib/types"

type Mode = "finale" | "meeting"
const titles = { finale: "Что я упустила?", meeting: "Две версии одной сцены" }

export function SecondLook({ work, compact = false, editMark }: { work: Work; compact?: boolean; editMark?: () => void }) {
  const { ready, state } = useStore()
  const { canAccessDepth } = useAccess()
  const { id } = work
  const paired = id === potterBook || id === potterFilm
  const bookId = paired ? potterBook : id
  const book = savedMark(bookId, state.progress[bookId])
  const film = paired ? savedMark(potterFilm, state.progress[potterFilm]) : undefined
  const finale = id === bookId && atFinalPage(id, book)
  const compare = paired && canAccessDepth(potterBook) && canAccessDepth(potterFilm)
  const read = meetingRead(book)
  const seen = filmSeen(film)
  if (!ready || !canAccessDepth(id) || (!finale && !(compare && (!compact || (read && seen))))) return null

  function editLink(target: string, hash: string, label: string) {
    return target === id && editMark
      ? <button type="button" onClick={editMark}>{label}</button>
      : <Link prefetch={false} href={`/work/${target}?tab=bookmark#${hash}`}>{label}</Link>
  }

  return <div className={compact ? "look-shortcuts" : "look-entries"}>
    {finale && book && <Invitation key={id} work={work} mode="finale" book={book} compact={compact} />}
    {compare && (read && seen && book && film
      ? <Invitation key={id + "-meeting"} work={work} mode="meeting" book={book} film={film} compact={compact} />
      : <div className="look-pair">
          <Clapperboard aria-hidden size={21} />
          <div><strong>{titles.meeting}</strong>
            <p>Чтобы сравнить книгу и фильм, {!read && editLink(potterBook, "book-progress", `отметьте главу ${meetingChapter} или более позднюю`)}
              {!read && !seen && " и "}
              {!seen && editLink(potterFilm, "watch-progress", "подтвердите полный просмотр")}.</p>
          </div>
        </div>)}
  </div>
}

type InvitationProps = { work: Work; mode: Mode; book: Bookmark; film?: Bookmark; compact: boolean }

function Invitation(props: InvitationProps) {
  const { mode, compact } = props
  const [open, setOpen] = useState(false)
  preload("/art/fox-companion.webp", { as: "image" })
  const meeting = mode === "meeting"
  const Icon = meeting ? Clapperboard : BookOpen
  return <>
    <button type="button" className={compact ? "desk-link" : "look-invite"} aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <Icon aria-hidden size={compact ? 17 : 23} />
      {compact ? titles[mode] : <><span><strong>{titles[mode]}</strong>
        <small>{meeting ? "Знакомство с Драко в книге и на экране" : "Три детали, к которым Лис предлагает вернуться после финала"}</small>
      </span><ArrowRight aria-hidden size={20} /></>}
    </button>
    {open && createPortal(<LookDialog {...props} close={() => setOpen(false)} />, document.body)}
  </>
}

function LookDialog({ work, mode, book, film, close }: InvitationProps & { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const title = useId()
  const meeting = mode === "meeting"
  const opened = useRef(new Set<number>())
  const [entries, setEntries] = useState<Discovery[]>([])
  const [error, setError] = useState("")
  const [attempt, retry] = useState(0)
  const [index, select] = useState(0)
  const mark = work.id === potterFilm && film ? film : book
  const body = JSON.stringify({ bookId: meeting ? potterBook : work.id, mode, book, film: meeting ? film : undefined })

  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const res = await fetch("/api/second-look", {
          method: "POST", headers: { "Content-Type": "application/json" }, body, signal: controller.signal,
        })
        const data = await res.json()
        if (controller.signal.aborted) return
        if (res.ok && Array.isArray(data) && data.length) setEntries(data)
        else setError(data?.error || "Не удалось открыть разбор.")
      } catch {
        if (!controller.signal.aborted) setError("Не удалось связаться с Листорией.")
      }
    }
    void load()
    return () => controller.abort()
  }, [attempt, body])

  function onReveal(item: number) {
    if (opened.current.has(item)) return
    opened.current.add(item)
    if (opened.current.size === entries.length) {
      trackStory(meeting ? "comparison_finish" : "second_look_finish")
    }
  }

  function move(step: number) {
    select(step)
    ref.current?.scrollTo(0, 0)
    ref.current?.querySelector("h2")?.focus({ preventScroll: true })
  }

  const art = mediaUrl(work.headerSrc || work.coverSrc)
  return <dialog className="look-window" ref={ref} aria-labelledby={title}
    onCancel={close} onClick={event => { if (event.target === event.currentTarget) close() }}>
    <div>
      <div className="look-bar">
        <span>{titles[mode]}</span>
        <button type="button" aria-label="Закрыть" onClick={close}><X aria-hidden size={21} /></button>
      </div>
      <header style={{ backgroundImage: `linear-gradient(0deg,#102c21 0%,#102c21b0 45%,#102c2112),url("${art}")` }}>
        <h2 id={title} tabIndex={-1}>{work.title}</h2>
      </header>
      <div className="look-paper">
        {error ? <div role="alert"><p>{error}</p>
          <button type="button" className="look-action" onClick={() => { setError(""); retry(attempt + 1) }}>Повторить</button></div>
          : !entries.length ? <p role="status">Открываем страницы…</p> : <>
            {!meeting && <nav aria-label="Детали книги">
              {entries.map((item, i) => <button key={item.where} type="button" aria-current={index === i ? "step" : undefined}
                onClick={() => move(i)}>Деталь {i + 1}</button>)}
            </nav>}
            {entries.map((item, i) => <div key={item.where} hidden={index !== i}>
              <Page item={item} work={work} mark={mark} onReveal={() => onReveal(i)}
                next={i < entries.length - 1 ? () => move(i + 1) : undefined} close={close} />
            </div>)}
          </>}
      </div>
    </div>
  </dialog>
}

function Page({ item, work, mark, next, close, onReveal }: {
  onReveal: () => void
  item: Discovery; work: Work; mark: Bookmark; next?: () => void; close: () => void
}) {
  const [shown, reveal] = useState(false)
  const [draft, edit] = useState("")
  const [saved, setSaved] = useState<boolean>()
  const { addNote } = useStore()
  const answer = useRef<HTMLDivElement>(null)

  function show() {
    onReveal()
    reveal(true)
    requestAnimationFrame(() => {
      answer.current?.focus({ preventScroll: true })
      answer.current?.scrollIntoView({ block: "nearest" })
    })
  }

  return <section className="look-page" aria-label={item.where}>
    <p className="look-kicker">{item.where}</p>
    <h3>{item.question}</h3>
    {!shown && item.film && <p>Вспомните обе встречи. Успели ли мальчики поговорить до этого? Кто был рядом?</p>}
    {shown && <div className="look-answer" ref={answer} tabIndex={-1}>
      {item.film ? <div className="look-columns">
        <div><h4><BookOpen size={19} aria-hidden />В книге</h4><p>{item.detail}</p></div>
        <div><h4><Clapperboard size={19} aria-hidden />В фильме</h4><p>{item.film}</p></div>
      </div> : <p>{item.detail}</p>}
      <div className="look-fox"><span className="fox-portrait" data-pose="found" aria-hidden />
        <div><h4>Взгляд Лиса</h4><p>{item.reading}</p></div>
      </div>
    </div>}
    {saved ? <p role="status">Мысль сохранена. <Link href="/diary" onClick={close}>Открыть дневник</Link></p> :
      <details className="look-note">
        <summary><Feather size={16} aria-hidden />Записать свою мысль</summary>
        <textarea aria-label="Моя мысль" rows={3} maxLength={1200} value={draft} onChange={e => edit(e.target.value)} />
        <button type="button" disabled={!draft.trim()} onClick={() => setSaved(addNote(work.id, mark, draft, "room"))}>Сохранить в дневник</button>
        {saved === false && <p role="alert">Не удалось сохранить. Скопируйте текст перед закрытием.</p>}
      </details>}
    <button type="button" className="look-action" onClick={!shown ? show : next ?? close}>
      {!shown ? item.film ? "Сравнить две версии" : "Открыть деталь" : next ? "Следующая деталь" : "Вернуться к истории"}
      <ArrowRight size={18} aria-hidden />
    </button>
  </section>
}
