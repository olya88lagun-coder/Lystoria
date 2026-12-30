"use client"

import Link from "next/link"
import { ArrowUpRight, Bookmark, GraduationCap, Search } from "lucide-react"
import { useStore } from "@/lib/store"
import { foxWelcome, waitingBook } from "@/lib/fox-welcome"
import { storyAtmosphere } from "@/lib/story-atmosphere"
import { FoxVoice } from "./fox-voice"
import { lessonReturn, readerReturn } from "@/lib/reader-return"
import { trackStory } from "@/lib/story-events"
import { readingProgress } from "@/lib/reading-progress"
import { mediaUrl } from "@/lib/media-url"
import { kindName, storyHref } from "@/lib/story-links"

export function HomeContinue() {
  const { ready, state } = useStore()
  const entry = ready ? readerReturn(state) : undefined
  const lesson = ready && !entry ? lessonReturn(state) : undefined
  const waiting = entry ? waitingBook(state, Date.now()) : undefined
  const scene = entry && storyAtmosphere(entry.work, entry.progress)
  const voice = entry && scene && foxWelcome(entry.work, state, scene.question, waiting)
  const meter = entry && readingProgress(entry.work.id, entry.progress.bookmark)
  const mark = entry?.progress.bookmark
  const position = mark?.kind === "episode" && mark.episode > 0
    ? `Сезон ${mark.season}, серия ${mark.episode}`
    : entry?.position
  const isFilm = entry?.work.kind === "film"
  const isSeries = entry?.work.kind === "series"
  return <div className="landing-hero-copy">
    {entry ? <div className="room-resume">
      {voice && <FoxVoice {...voice} />}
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
      <div className="landing-actions">
        <Link href={entry.href} className="copper-button" onClick={() => trackStory(entry.last ? "fox_open" : "story_resume")}>{isFilm && entry.progress.status === "finished" ? "К фильму" : isFilm ? "К отметке просмотра" : isSeries ? "К сериалу" : entry.action} <ArrowUpRight size={18} aria-hidden="true" /></Link>
        {entry.last ? <Link href={entry.progress.letter ? "/room#letter-" + entry.work.id : entry.path} className="landing-secondary">{entry.progress.letter ? "К письму из прошлого" : "Вернуться к главе"}</Link>
          : <Link href="/room" className="landing-secondary">На мою полку</Link>}
      </div>
      {waiting && waiting.id !== entry.work.id && !entry.last && <Link className="fox-reminder"
        href={storyHref(waiting, state.progress[waiting.id])} prefetch={false}>
        <Bookmark size={15} aria-hidden /> <span>Давно не открывали «{waiting.title}». Вернуться к закладке?</span>
      </Link>}
    </div> : <div className="room-welcome-copy">
      <p className="story-eyebrow">Ваш спутник в мире историй</p>
      <h1 id="landing-title">У каждой истории<br /><em>есть второй мир</em></h1>
      <p className="landing-lead">Обсуждайте книги, фильмы и сериалы с лисом. Вспомните, кто кому приходится, или разберите сцену, о которой всё ещё думаете.</p>
      <div className="landing-actions">
        <Link href="#story-search" className="copper-button" scroll={false}
          onNavigate={() => {
            const search = document.getElementById("story-search")
            search?.focus({ preventScroll: true })
            // Focusing an already visible input can leave every suggestion below the fold.
            search?.scrollIntoView({ block: "center" })
          }}><Search size={18} aria-hidden />Разобраться в истории</Link>
        <Link href="/catalog/books/school" className="landing-secondary lesson-entry"><GraduationCap size={21} aria-hidden />Подготовиться к уроку</Link>
      </div>
      {lesson && <Link className="fox-reminder" href={lesson.href} prefetch={false}>
        <Bookmark size={15} aria-hidden /> <span>К моему ответу по книге «{lesson.title}»</span>
      </Link>}
      <p className="landing-outside">Чтение и просмотр — вне сайта. <Link href="#example">Пример разговора с лисом</Link></p>
    </div>}
  </div>
}
