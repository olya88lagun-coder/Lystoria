"use client"

import { trackStory } from "@/lib/story-events"
import Link from "next/link"
import { useState } from "react"
import { Feather } from "lucide-react"
import { lessonLabelFor, noteHref } from "@/lib/notes"
import { useStore } from "@/lib/store"

export function LessonClubLink({ children }: { children: React.ReactNode }) {
  return <Link href="/together/onegin" onNavigate={() => trackStory("lesson_club")}>{children}</Link>
}

export function LessonAnswer({ workId }: { workId: string }) {
  const { state, ready, addNote } = useStore()
  const [draft, setDraft] = useState("")
  const [message, setMessage] = useState("")
  const latest = state.notes.find(note => note.workId === workId && note.origin === "lesson" && !note.deletedAt)
  const mark = state.progress[workId]?.bookmark
  const started = mark?.kind === "chapter" && mark.index > 0

  return <form onSubmit={event => {
    event.preventDefault()
    if (!ready || !draft.trim()) return
    // The public excerpts may be read before any chapter is marked complete.
    // The answer must remain accessible even at the start of the book.
    if (!addNote(workId, { kind: "chapter", index: 0, label: lessonLabelFor(workId) }, draft, "lesson")) {
      setMessage("Не удалось сохранить запись. Скопируйте ответ перед уходом со страницы.")
      return
    }
    trackStory("lesson_saved")
    setDraft("")
    setMessage("Ответ сохранён в дневнике.")
  }}>
    <label htmlFor="lesson-answer">Мой ответ</label>
    <textarea id="lesson-answer" rows={3} className="ym-disable-keys" value={draft}
      aria-describedby="lesson-storage" placeholder="Какие слова помогли вам ответить?"
      onChange={event => { setDraft(event.target.value); setMessage("") }} />
    <small id="lesson-storage">Записи хранятся в этом браузере. Закладка не изменится.</small>
    <p role="status">{message}</p>
    <div className="lesson-actions">
      <button type="submit" disabled={!ready || !draft.trim()}>
        <Feather size={17} aria-hidden />Сохранить в дневник
      </button>
      <Link href={latest ? noteHref(latest) : `/work/${workId}?tab=diary`}>
        {latest ? "Открыть ответ" : "Дневник книги"}
      </Link>
    </div>
    {ready && <Link className="lesson-continue" href={`/work/${workId}?tab=path`}>
      {started ? "К моей закладке" : "Начать чтение"}
    </Link>}
  </form>
}
