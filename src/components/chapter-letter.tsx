"use client"

import { useState } from "react"
import { Mail, MailOpen } from "lucide-react"
import type { WorkProgress } from "@/lib/types"
import { trackStory } from "@/lib/story-events"

type Props = {
  chapter: number
  finished: boolean
  letter: WorkProgress["letter"]
  save: (letter: WorkProgress["letter"]) => void
}

export function ChapterLetter({ chapter, finished, letter, save }: Props) {
  const [draft, setDraft] = useState("")
  const [revealed, reveal] = useState(false)
  const [confirm, ask] = useState(false)
  if (!letter && finished) return null
  if (!letter) return <details className="chapter-letter">
    <summary><Mail size={19} aria-hidden />Письмо себе в последнюю главу</summary>
    <form onSubmit={event => {
      event.preventDefault()
      if (!draft.trim()) return
      save({ text: draft.trim(), chapter })
      setDraft("")
      trackStory("letter_sealed")
    }}>
      <label>Кому вы сейчас верите? Чем, по-вашему, всё закончится?
        <textarea value={draft} maxLength={1200} required rows={3} placeholder="Мне кажется, что…"
          onChange={event => setDraft(event.target.value)} />
      </label>
      <p>Лис вернёт письмо, когда вы отметите последнюю главу. Оно хранится только в этом браузере. На общем устройстве его смогут открыть и другие.</p>
      <button type="submit" disabled={!draft.trim()}>Запечатать письмо</button>
    </form>
  </details>
  return <div className="chapter-letter sealed-letter">
    <div role="status">
      {finished ? <MailOpen size={19} aria-hidden /> : <Mail size={19} aria-hidden />}
      {finished ? "Вам письмо из прошлого" : "Письмо запечатано до конца книги"}
    </div>
    {finished && (revealed ? <>
      <p>Вы написали это на отметке {letter.chapter}</p>
      <blockquote>{letter.text}</blockquote>
      {letter.reply ? <><p>Ваш ответ после финала</p><blockquote>{letter.reply}</blockquote></> :
        <p>Что вы угадали? К кому изменилось ваше отношение?</p>}
    </> : <button type="button" onClick={() => { reveal(true); trackStory("letter_opened") }}>Распечатать письмо</button>)}
    {confirm ? <div role="group" aria-label="Удалить письмо без возможности восстановления?">
      <p>{letter.reply ? "Удалить письмо вместе с ответом навсегда?" : "Удалить письмо навсегда?"}</p>
      <button type="button" onClick={() => { save(undefined); ask(false); reveal(false) }}>Да, удалить</button>
      <button type="button" onClick={() => ask(false)}>Оставить</button>
    </div> : <button type="button" className="letter-remove" onClick={() => ask(true)}>Удалить письмо</button>}
  </div>
}
