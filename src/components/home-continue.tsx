"use client"

import Link from "next/link"
import { ArrowUpRight, Bookmark } from "lucide-react"
import { useStore } from "@/lib/store"
import { resumeWork } from "@/lib/personal-shelf"
import { formatBookmark } from "@/lib/bookmark"
import { storyHref } from "@/lib/story-links"
import { trackStory } from "@/lib/story-events"

export function HomeContinue() {
  const { ready, state } = useStore()
  const work = ready ? resumeWork(state) : undefined
  const progress = work && state.progress[work.id]
  return <div className="landing-hero-copy">
    {work && progress ? <>
      <p className="story-eyebrow">На вашей закладке</p>
      <h1 id="landing-title">{work.title}</h1>
      <p className="landing-lead resume-line"><Bookmark size={19} aria-hidden="true" />{formatBookmark(progress.bookmark)}</p>
      <div className="landing-actions">
        <Link href={storyHref(work, progress)} className="copper-button" onClick={() => trackStory("story_resume")}>Продолжить с закладки <ArrowUpRight size={18} aria-hidden="true" /></Link>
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
    <p className="landing-outside">Чтение и просмотр — вне сайта. Здесь можно разобраться в сюжете и сохранить свои впечатления.</p>
  </div>
}
