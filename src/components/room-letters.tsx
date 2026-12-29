"use client"

import Link from "next/link"
import { useState } from "react"
import { formatBookmark } from "@/lib/bookmark"
import { closingQuestions } from "@/lib/reader-return"
import { letterStage, type LetterAction } from "@/lib/room-keepsakes"
import { useStore } from "@/lib/store"
import { storyHref } from "@/lib/story-links"
import type { Work } from "@/lib/types"

function chapterName(id: string, index: number) {
  return id === "flowers-for-algernon" ? `Отчёт ${index}` : `Глава ${index}`
}

const labels = {
  ready: "Можно открыть", sealed: "Запечатано", write: "Написать письмо",
  finished: "Прочитано", unstarted: "Нет закладки", unavailable: "Нет глав",
}
const priority = { ready: 0, write: 2, sealed: 1, unstarted: 3, finished: 4, unavailable: 5 }

export function RoomLetters({ books, initialId }: { books: Work[]; initialId?: string }) {
  const { state, saveLetter } = useStore()
  const [selected, select] = useState(initialId)
  const [opened, reveal] = useState(false)
  const [confirm, ask] = useState(false)
  const [answer, flip] = useState(false)
  const [editing, edit] = useState(false)
  const [drafts, setDraft] = useState<Record<string, string>>({})
  const [notice, tell] = useState("")
  const [error, warn] = useState(false)
  const ordered = books.map(work => ({ work, stage: letterStage(work, state.progress[work.id]) }))
    .sort((a, b) => priority[a.stage] - priority[b.stage])
  const { work, stage } = ordered.find(item => item.work.id === selected) ?? ordered[0]
  const progress = state.progress[work.id]
  const letter = progress?.letter
  const key = work.id + (letter ? "-reply" : "-letter")
  const draft = drafts[key] ?? (letter?.reply || "")
  const reading = stage === "ready" && opened
  function reset(id: string) {
    select(id)
    reveal(false)
    ask(false)
    warn(false)
    edit(false)
    tell("")
    flip(false)
  }
  function save(action: LetterAction) {
    if (!saveLetter(work.id, action)) return warn(true)
    reset(work.id)
    setDraft(prev => {
      const next = { ...prev }
      delete next[key]
      return next
    })
    if (action.type === "reply") {
      reveal(true)
      flip(true)
      tell("Ответ сохранён вместе с письмом")
    } else tell(action.type === "seal" ? "Письмо запечатано" : "Письмо удалено")
  }
  const form = <form onSubmit={event => {
    event.preventDefault()
    if (draft.trim()) save({ type: reading ? "reply" : "seal", text: draft })
  }}>
    <label htmlFor="desk-letter-text">{reading ? closingQuestions[work.id] ?? "Что изменилось после последней главы?"
      : work.id === "eugene-onegin" && stage === "write" && progress.bookmark.kind === "chapter" && progress.bookmark.index >= 3
        ? "Какой ответ на письмо Татьяны вы бы сочли честным?"
        : "Чем, по-вашему, закончится эта история?"}</label>
    <textarea id="desk-letter-text" value={draft} required rows={5} maxLength={1200}
      placeholder={reading ? "Теперь я думаю…" : "Мне кажется…"}
      onChange={event => { setDraft({ ...drafts, [key]: event.target.value }); warn(false) }} />
    <button type="submit" className="desk-primary" disabled={!draft.trim()}>{reading ? "Сохранить ответ" : "Запечатать письмо"}</button>
  </form>

  return <>
    <label className="sr-only" htmlFor="letter-book">Выбрать книгу</label>
    <select id="letter-book" value={work.id} onChange={event => reset(event.target.value)}>
      {ordered.map(({ work: book, stage }) => <option key={book.id} value={book.id}>{book.title} · {labels[stage]}</option>)}
    </select>
    {notice && <p role="status" className="keepsake-notice">{notice}</p>}
    {error && <p role="alert">Браузер не сохранил изменения. Скопируйте текст и проверьте свободное место.</p>}
    {!reading && <div className="letter-invitation">
      <span className="keepsake-art" data-art="letter" aria-hidden="true" />
      {stage === "write" ? <>
        <h3>{formatBookmark(progress.bookmark)}</h3>
        <p>Напишите себе в последнюю главу. Лис вернёт конверт, когда вы дочитаете книгу.</p>
      </> : stage === "ready" ? <>
        <h3>Вам письмо из прошлого</h3>
        <p>{letter && chapterName(work.id, letter.chapter)} · Можно прочесть сейчас или оставить на потом.</p>
        <button type="button" className="desk-primary" onClick={() => { reveal(true); ask(false); tell("") }}>Распечатать письмо</button>
      </> : stage === "sealed" ? <>
        <h3>До последней главы</h3>
        <p>{letter && chapterName(work.id, letter.chapter)} · Лис вернёт письмо, когда вы дочитаете книгу.</p>
        <Link prefetch={false} className="keepsake-link" href={storyHref(work, progress)}>Продолжить чтение</Link>
      </> : stage === "finished" ? <>
        <h3>Книга уже прочитана</h3>
        <p>Впечатления о финале можно оставить в дневнике. Для письма выберите книгу, которую ещё читаете.</p>
        <Link href={`/work/${work.id}?tab=diary`} className="keepsake-link" prefetch={false}>В дневник книги</Link>
      </> : <>
        <h3>Письмо в последнюю главу</h3>
        <p>Выберите книгу и отметьте в ней первую прочитанную главу. Вернитесь сюда, чтобы запечатать свою догадку до финала.</p>
        <Link className="keepsake-link" href={`/work/${work.id}?tab=path`} prefetch={false}>Открыть «{work.title}»</Link>
      </>}
    </div>}
    {stage === "write" && form}
    {reading && letter && <>
      <div className="letter-flip">
        <button type="button" aria-pressed={!answer} onClick={() => flip(false)}>Моё письмо</button>
        <button type="button" aria-pressed={answer} onClick={() => flip(true)}>Мой ответ</button>
      </div>
      <div className="letter-sheets" data-answer={answer}>
        <article className="keepsake-page">
          <p>Тогда · {chapterName(work.id, letter.chapter)}</p>
          <blockquote>{letter.text}</blockquote>
          <button type="button" className="keepsake-link" onClick={() => flip(true)}>{letter.reply ? "Читать ответ" : "Ответить себе"}</button>
        </article>
        <article className="keepsake-page">
          <p>После финала</p>
          {letter.reply && !editing ? <>
            <blockquote>{letter.reply}</blockquote>
            <button type="button" className="keepsake-link" onClick={() => { edit(true); tell("") }}>Изменить ответ</button>
          </> : form}
        </article>
      </div>
    </>}
    {letter && (confirm ? <div role="group" aria-label="Подтверждение удаления">
      <p>{letter.reply ? "Удалить письмо вместе с ответом навсегда?" : "Удалить письмо навсегда?"}</p>
      <div className="keepsake-tools">
        <button type="button" className="keepsake-link" onClick={() => ask(false)}>Оставить</button>
        <button type="button" className="keepsake-link" onClick={() => save({ type: "remove" })}>Да, удалить</button>
      </div>
    </div> : <button type="button" className="keepsake-link letter-erase" onClick={() => ask(true)}>Удалить письмо</button>)}
  </>
}
