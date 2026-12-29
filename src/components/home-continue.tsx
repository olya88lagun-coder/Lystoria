"use client"

import Link from "next/link"
import { ArrowUpRight, Bookmark, GraduationCap, Search } from "lucide-react"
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
  const mark = entry?.progress.bookmark
  const position = mark?.kind === "episode" && mark.episode > 0
    ? `Сезон ${mark.season}, серия ${mark.episode}`
    : entry?.position
  const isFilm = entry?.work.kind === "film"
  const isSeries = entry?.work.kind === "series"
  return <div className="landing-hero-copy">
    {entry ? <div className="room-resume">
      <p className="story-eyebrow">{entry.last ? "У последней главы" : isFilm ? "Ваш фильм" : isSeries ? "Ваш сериал" : "На вашей закладке"}</p>
      <div className="resume-book">
        <Link href={entry.path} className="resume-cover" aria-label={`К закладке «${entry.work.title}»`}>
          <img src={mediaUrl(entry.work.coverSrc)} alt="" width={144} height={202} />
        </Link>
        <div>
          <p className="resume-author">{entry.work.kind === "book" ? entry.work.author : `${kindName[entry.work.kind]} · ${entry.work.year}`}</p>
          <h1 id="landing-title" data-long={entry.work.title.length > 20}>{entry.work.title}</h1>
          <p className="landing-lead resume-line"><Bookmark size={17} aria-hidden="true" />{position}</p>
          {meter && meter.total > 0 && !entry.last && <div className="resume-track" role="progressbar"
            aria-label="Путь по истории" aria-valuemin={0} aria-valuemax={100} aria-valuenow={meter.percent}>
            <i style={{ width: `${meter.percent}%` }} />
          </div>}
        </div>
      </div>
      {entry.last && <p className="landing-lead closing-question">{entry.prompt}</p>}
      <div className="landing-actions">
        <Link href={entry.href} className="copper-button" onClick={() => trackStory(entry.last ? "fox_open" : "story_resume")}>{isFilm ? "К отметке просмотра" : isSeries ? "К сериалу" : entry.action} <ArrowUpRight size={18} aria-hidden="true" /></Link>
        {entry.last ? <Link href={entry.path} className="landing-secondary">{entry.progress.letter ? "К письму из прошлого" : "Вернуться к главе"}</Link>
          : <Link href="/room" className="landing-secondary">На мою полку</Link>}
      </div>
    </div> : <div className="room-welcome-copy">
      <p className="story-eyebrow">Ваш спутник в мире историй</p>
      <h1 id="landing-title">У каждой истории<br /><em>есть второй мир</em></h1>
      <p className="landing-lead">Обсуждайте книги, фильмы и сериалы с лисом. Вспомните, кто кому приходится, или разберите сцену, о которой всё ещё думаете.</p>
      <div className="landing-actions">
        <Link href="#story-search" className="copper-button" scroll={false}
          onNavigate={() => document.getElementById("story-search")?.focus()}><Search size={18} aria-hidden />Разобраться в истории</Link>
        <Link href="/catalog/books/school" className="landing-secondary lesson-entry"><GraduationCap size={21} aria-hidden />Подготовиться к уроку</Link>
      </div>
      <p className="landing-outside">Чтение и просмотр — вне сайта. <Link href="#example">Пример разговора с лисом</Link></p>
    </div>}
  </div>
}
