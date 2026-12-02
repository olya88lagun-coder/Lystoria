"use client"

import Link from "next/link"
import { NotebookPen } from "lucide-react"
import { useStore } from "@/lib/store"
import { getWork, works } from "@/lib/works"
import { formatBookmark } from "@/lib/bookmark"

export function PersonalDiary() {
  const { state, ready } = useStore()
  return (
    <section className="personal-page paper-surface">
      <p className="story-eyebrow">Остаётся со мной</p>
      <h1>Мой дневник</h1>
      <p className="story-subtitle">Мысли, которые хочется сохранить</p>
      {!ready ? (
        <p role="status">Открываем дневник…</p>
      ) : state.notes.length ? (
        <div className="diary-entries">
          {state.notes.map((note) => (
            <article key={note.id}>
              <p className="story-kicker">
                {getWork(note.workId)?.title} · {formatBookmark(note.bookmark)}
              </p>
              <p className="diary-entry-text">{note.text}</p>
              <footer>
                <time dateTime={note.createdAt}>
                  {new Intl.DateTimeFormat("ru", { dateStyle: "long" }).format(
                    new Date(note.createdAt)
                  )}
                </time>
                <Link href={`/work/${note.workId}?tab=diary`}>
                  В мир произведения
                </Link>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <div className="personal-empty">
          <NotebookPen size={40} />
          <h2>Пока чистая страница</h2>
          <p>
            Открой произведение и сохрани первую мысль на вкладке «Заметки».
          </p>
        </div>
      )}
      <h2 className="diary-choose-title">О какой истории напишем?</h2>
      <div className="diary-work-links">
        {works.map((work) => (
          <Link href={`/work/${work.id}?tab=diary`} key={work.id}>
            {work.title}
          </Link>
        ))}
      </div>
    </section>
  )
}
