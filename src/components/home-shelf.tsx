"use client"

import Link from "next/link"
import { useState } from "react"
import { Bookmark } from "lucide-react"
import { BookCover } from "./book-cover"
import { DailyWordCard } from "./daily-word-card"
import { useStore } from "@/lib/store"
import { personalShelf } from "@/lib/personal-shelf"
import { readerReturn, atLastChapter } from "@/lib/reader-return"
import { formatBookmark } from "@/lib/bookmark"
import { readingProgress } from "@/lib/reading-progress"
import type { WorkKind } from "@/lib/types"
import { selectNotes, noteHref } from "@/lib/notes"
import { storyHref } from "@/lib/story-links"
import { trackStory } from "@/lib/story-events"
import { getWork } from "@/lib/works"

const filters: { id: "all" | WorkKind; label: string }[] = [
  { id: "all", label: "Всё" }, { id: "book", label: "Книги" },
  { id: "film", label: "Фильмы" }, { id: "series", label: "Сериалы" },
]

export function HomeShelf() {
  const { state, getProgress, ready } = useStore()
  const [filter, setFilter] = useState<"all" | WorkKind>("all")
  const entry = ready ? readerReturn(state) : undefined
  const featured = entry?.work
  const shelf = ready ? personalShelf(state) : []
  const visible = shelf.filter(work => filter === "all" || work.kind === filter)
  const recentNotes = ready ? selectNotes(state.notes).slice(0, 3) : []
  return (
    <div className="room-page">
      <section className="room-hero" aria-labelledby="room-title">
        <div className="room-hero-art" aria-hidden="true" />
        <div className="room-hero-content">
          <p className="story-eyebrow">Моя комната</p>
          <h1 id="room-title">{featured ? "С возвращением" : shelf.length ? "Ваши истории" : "Что откроем первым?"}</h1>
          {featured && entry ? (
            <div className="room-current">
              <Link href={`/work/${featured.id}`} className="room-feature-cover" aria-label={`Открыть «${featured.title}»`}>
                <BookCover title={featured.title} coverSrc={featured.coverSrc} tone={featured.coverTone ?? ""} compact />
              </Link>
              <div className="room-invitation">
                <p className="room-bookmark"><Bookmark size={17} aria-hidden="true" />{entry.position}</p>
                <p className="fox-invitation">{entry.last ? `Чем запомнилась история «${featured.title}»?` : `Вернёмся к «${featured.title}»?`}</p>
                <Link href={entry.href} onClick={() => trackStory(entry.last ? "fox_open" : "story_resume")} className="copper-button">{entry.action}</Link>
                {entry.last ? <Link href={entry.path} className="story-text-link">{entry.progress.letter ? "К письму из прошлого" : "Вернуться к главе"}</Link>
                  : featured.kind === "film" ? <Link href={`/work/${featured.id}?tab=diary`} className="story-text-link">К заметкам о фильме</Link>
                  : <Link href={entry.discussion} className="story-text-link">Поговорить с лисом</Link>}
              </div>
            </div>
          ) : (
            <div className="room-welcome">
              <p>{ready ? "Здесь собираются ваши закладки и мысли о прочитанном и увиденном." : "Загружаем ваши истории…"}</p>
              <Link href="/catalog" className="copper-button">Выбрать историю в каталоге</Link>
            </div>
          )}
        </div>
      </section>
      <section id="shelf" className="room-shelf paper-surface" aria-labelledby="shelf-title">
        <div className="room-shelf-main">
          <div className="section-heading"><h2 id="shelf-title">Моя полка</h2><span className="ink-rule" /></div>
          <p className="room-storage-note">Закладки и заметки сохраняются в этом браузере. Откройте историю и отметьте свой прогресс — она появится здесь.</p>
          <div className="story-filters" aria-label="Формат произведений">
            {filters.map(item => <button key={item.id} type="button" onClick={() => setFilter(item.id)} aria-pressed={filter === item.id}>{item.label}</button>)}
          </div>
          <div className="room-book-list">
            {visible.map(work => {
              const progress = getProgress(work.id)
              const reading = readingProgress(work.id, progress.bookmark)
              return (
                <Link href={storyHref(work, progress)} className="shelf-book" key={work.id}>
                  <BookCover title={work.title} author={work.author} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact />
                  <div className="shelf-book-copy">
                    <p className="story-kicker">{work.kind === "book" ? "Книга" : work.kind === "film" ? "Фильм" : "Сериал"}</p>
                    <h3>{work.title}</h3>
                    <p className="shelf-position">{progress.status === "finished" ? "Завершено" : atLastChapter(work, progress) ? "Последняя глава" : progress.status === "want" ? "В планах" : formatBookmark(progress.bookmark)}</p>
                    {progress.letter && <p className="shelf-letter">Письмо себе · {reading.total > 0 && reading.current >= reading.total ? "можно открыть" : "ждёт финала"}</p>}
              {reading.total > 0 && <div className="reading-meter" role="progressbar" aria-label={`Прогресс: ${work.title}`} aria-valuenow={reading.percent} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${reading.percent}%` }} /></div>}
                  </div>
                </Link>
              )
            })}
          </div>
          {ready && visible.length === 0 && <div className="room-empty"><h3>{shelf.length ? "В этом разделе пока нет историй" : "Ваша полка пока пуста"}</h3><p>Выберите произведение, сохраните закладку или первую мысль.</p><Link href="/catalog" className="story-text-link">Открыть каталог</Link></div>}
          {recentNotes.length > 0 && <section className="room-recent-notes" aria-label="Последние личные записи">
            <div><h3>Последние записи</h3><Link href="/diary">Все записи</Link></div>
            <ul>{recentNotes.map(note => <li key={note.id}><Link href={noteHref(note)}>
              <small>{getWork(note.workId)?.title} · {formatBookmark(note.bookmark)}</small>
              <p>{note.text}</p><span>Вернуться к записи</span>
            </Link></li>)}</ul>
          </section>}
        </div>
        <DailyWordCard />
      </section>
    </div>
  )
}
