"use client"

import Link from "next/link"
import { useState } from "react"
import { Bookmark, Sparkles } from "lucide-react"
import { BookCover } from "./book-cover"
import { useStore } from "@/lib/store"
import { works } from "@/lib/works"
import { formatBookmark } from "@/lib/bookmark"
import { readingProgress } from "@/lib/reading-progress"
import { dailySixWords } from "@/lib/word-game-words"
import type { WorkKind } from "@/lib/types"

const filters: { id: "all" | WorkKind; label: string }[] = [
  { id: "all", label: "Всё" },
  { id: "book", label: "Книги" },
  { id: "film", label: "Фильмы" },
  { id: "series", label: "Сериалы" },
]

export function HomeShelf() {
  const { getProgress, ready } = useStore()
  const [filter, setFilter] = useState<"all" | WorkKind>("all")
  const featured =
    works.find((work) => getProgress(work.id).status === "in_progress") ??
    works[0]
  const bookmark = getProgress(featured.id).bookmark
  const started =
    readingProgress(featured.id, bookmark).current > 0 ||
    (bookmark.kind === "timecode" && bookmark.seconds > 0)
  const coverOrder = [
    "harry-potter-film",
    "master-and-margarita",
    "friends",
    "little-prince",
    "beartown",
    "chernobyl",
    "stalker",
  ]
  const shelf = [...works].sort(
    (a, b) =>
      Number(getProgress(b.id).status === "in_progress") -
        Number(getProgress(a.id).status === "in_progress") ||
      coverOrder.indexOf(a.id) - coverOrder.indexOf(b.id)
  )
  return (
    <div className="room-page">
      <section className="room-hero" aria-labelledby="room-title">
        <div className="room-hero-art" aria-hidden="true" />
        <div className="room-ambience" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="room-hero-content">
          <p className="story-eyebrow">Моя комната</p>
          <h1 id="room-title">
            Истории ждут
            <br />
            продолжения
          </h1>
          <div className="room-current">
            <Link
              href={`/work/${featured.id}`}
              className="room-feature-cover"
              aria-label={`Открыть «${featured.title}»`}
            >
              <BookCover
                title={featured.title}
                coverSrc={featured.coverSrc}
                tone={featured.coverTone ?? ""}
                compact
              />
            </Link>
            <div className="room-invitation">
              <p className="room-bookmark">
                <Bookmark size={17} aria-hidden="true" />
                {ready ? formatBookmark(bookmark) : "Ваша история"}
              </p>
              <p className="fox-invitation">
                {started
                  ? "Ну что, обсудим, на чём ты остановилась?"
                  : "У каждой истории есть дверь. Откроем твою?"}
              </p>
              <Link
                href={`/work/${featured.id}?tab=${started ? "companion" : "bookmark"}`}
                className="copper-button"
              >
                {started ? "Поговорить с лисом" : "Открыть историю"}
              </Link>
              <Link
                href={`/work/${featured.id}?tab=cast`}
                className="story-text-link"
              >
                Продолжить исследование
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="shelf" className="room-shelf paper-surface">
        <div className="room-shelf-main">
          <div className="section-heading">
            <h2>Сейчас со мной</h2>
            <span className="ink-rule" />
          </div>
          <div className="story-filters" aria-label="Формат произведений">
            {filters.map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="room-book-list">
            {shelf
              .filter((work) => filter === "all" || work.kind === filter)
              .map((work) => {
                const progress = getProgress(work.id)
                const reading = readingProgress(work.id, progress.bookmark)
                return (
                  <Link
                    href={`/work/${work.id}`}
                    className="shelf-book"
                    key={work.id}
                  >
                    <BookCover
                      title={work.title}
                      author={work.author}
                      coverSrc={work.coverSrc}
                      tone={work.coverTone ?? ""}
                      compact
                    />
                    <div className="shelf-book-copy">
                      <p className="story-kicker">
                        {work.kind === "book"
                          ? "Книга"
                          : work.kind === "film"
                            ? "Фильм"
                            : "Сериал"}
                      </p>
                      <h3>{work.title}</h3>
                      <p className="shelf-position">
                        {ready ? formatBookmark(progress.bookmark) : "…"}
                      </p>
                      {reading.total > 0 && (
                        <div
                          className="reading-meter"
                          role="progressbar"
                          aria-label={`Прогресс: ${work.title}`}
                          aria-valuenow={reading.percent}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <span style={{ width: `${reading.percent}%` }} />
                        </div>
                      )}
                    </div>
                  </Link>
                )
              })}
          </div>
        </div>
        <aside className="daily-word">
          <Sparkles aria-hidden="true" />
          <p>Шесть слов дня</p>
          <h2>{dailySixWords()[0]!.word}</h2>
          <p className="daily-word-hint">
            Сегодня новая шестёрка.
            <br />
            Угадаешь все шесть?
          </p>
          <Link href="/games" className="copper-button">
            Играть сегодня
          </Link>
          <span className="daily-word-decoration" aria-hidden="true">
            ✧
          </span>
        </aside>
      </section>
    </div>
  )
}
