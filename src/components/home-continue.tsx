"use client"

import Link from "next/link"
import { ArrowUpRight, Bookmark } from "lucide-react"
import { useStore } from "@/lib/store"
import { readerReturn } from "@/lib/reader-return"
import { trackStory } from "@/lib/story-events"
import { readingProgress } from "@/lib/reading-progress"
import { mediaUrl } from "@/lib/media-url"
import { kindName } from "@/lib/story-links"

export function HomeContinue() {
  const { ready, state } = useStore()
  const entry = ready ? readerReturn(state) : undefined
  const meter = entry && readingProgress(entry.work.id, entry.progress.bookmark)
  return <div className="landing-hero-copy">
    {entry ? <div className="room-resume">
      <p className="story-eyebrow">{entry.last ? "У последней главы" : "На вашей закладке"}</p>
      <div className="resume-book">
        <Link href={entry.path} className="resume-cover" aria-label={`К закладке «${entry.work.title}»`}>
          <img src={mediaUrl(entry.work.coverSrc)} alt="" width={144} height={202} />
        </Link>
        <div>
          <p className="resume-author">{entry.work.kind === "book" ? entry.work.author : `${kindName[entry.work.kind]} · ${entry.work.year}`}</p>
          <h1 id="landing-title" data-long={entry.work.title.length > 20}>{entry.work.title}</h1>
          <p className="landing-lead resume-line"><Bookmark size={17} aria-hidden="true" />{entry.position}</p>
          {meter && meter.total > 0 && !entry.last && <div className="resume-track" role="progressbar"
            aria-label="Путь по истории" aria-valuemin={0} aria-valuemax={100} aria-valuenow={meter.percent}>
            <i style={{ width: `${meter.percent}%` }} />
          </div>}
        </div>
      </div>
      {entry.last && <p className="landing-lead closing-question">{entry.prompt}</p>}
      <div className="landing-actions">
        <Link href={entry.href} className="copper-button" onClick={() => trackStory(entry.last ? "fox_open" : "story_resume")}>{entry.action} <ArrowUpRight size={18} aria-hidden="true" /></Link>
        {entry.last ? <Link href={entry.path} className="landing-secondary">{entry.progress.letter ? "К письму из прошлого" : "Вернуться к главе"}</Link>
          : <Link href="/room" className="landing-secondary">На мою полку</Link>}
      </div>
    </div> : <div className="room-welcome-copy">
      <p className="story-eyebrow">Ваш спутник в мире историй</p>
      <h1 id="landing-title">У каждой истории<br /><em>есть второй мир</em></h1>
      <p className="landing-lead">Обсуждайте книги, фильмы и сериалы с лисом. Отметьте, где остановились, чтобы вспомнить героев и заметить важные детали.</p>
      <div className="landing-actions">
        <Link href="/catalog" className="copper-button">Выбрать историю <ArrowUpRight size={18} aria-hidden="true" /></Link>
        <a href="#example" className="landing-secondary">Попробовать с лисом</a>
      </div>
      <p className="landing-outside">Чтение и просмотр — вне сайта. Здесь остаются ваши закладки и впечатления.</p>
    </div>}
  </div>
}
