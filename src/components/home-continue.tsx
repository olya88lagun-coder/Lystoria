"use client"

import Link from "next/link"
import { ArrowUpRight, Bookmark } from "lucide-react"
import { useStore } from "@/lib/store"
import { readerReturn } from "@/lib/reader-return"
import { trackStory } from "@/lib/story-events"

export function HomeContinue() {
  const { ready, state } = useStore()
  const entry = ready ? readerReturn(state) : undefined
  return <div className="landing-hero-copy">
    {entry ? <>
      <p className="story-eyebrow">{entry.last ? "У последней главы" : "На вашей закладке"}</p>
      <h1 id="landing-title">{entry.work.title}</h1>
      <p className="landing-lead resume-line"><Bookmark size={19} aria-hidden="true" />{entry.position}</p>
      {entry.last && <p className="landing-lead closing-question">{entry.prompt}</p>}
      <div className="landing-actions">
        <Link href={entry.href} className="copper-button" onClick={() => trackStory(entry.last ? "fox_open" : "story_resume")}>{entry.action} <ArrowUpRight size={18} aria-hidden="true" /></Link>
        {entry.last && <Link href={entry.path} className="landing-secondary">{entry.progress.letter ? "К письму из прошлого" : "Вернуться к главе"}</Link>}
        <Link href="/room" className="landing-secondary">На мою полку</Link>
      </div>
    </> : <>
      <p className="story-eyebrow">Ваш спутник в мире историй</p>
      <h1 id="landing-title">У каждой истории<br /><em>есть второй мир</em></h1>
      <p className="landing-lead">Обсуждайте книги, фильмы и сериалы с лисом. Отметьте, где остановились, и узнайте, кто есть кто и какие детали стоит заметить.</p>
      <div className="landing-actions">
        <Link href="/catalog" className="copper-button">Выбрать историю <ArrowUpRight size={18} aria-hidden="true" /></Link>
        <a href="#example" className="landing-secondary">Попробовать с лисом</a>
      </div>
    </>}
    {!entry && <p className="landing-outside">Чтение и просмотр — вне сайта. Здесь можно разобраться в сюжете и сохранить свои впечатления.</p>}
  </div>
}
