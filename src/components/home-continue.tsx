"use client"

import Link from "next/link"
import { Bookmark } from "lucide-react"
import { useStore } from "@/lib/store"
import { resumeWork } from "@/lib/personal-shelf"
import { formatBookmark } from "@/lib/bookmark"

export function HomeContinue() {
  const { ready, state, getProgress } = useStore()
  const work = ready ? resumeWork(state) : undefined
  if (!work) return null
  return (
    <section className="landing-continue" aria-label="Продолжить свою историю">
      <Bookmark size={23} aria-hidden="true" />
      <div>
        <p className="story-kicker">Ваша история ждёт</p>
        <h2>{work.title}</h2>
        <p>{formatBookmark(getProgress(work.id).bookmark)}</p>
      </div>
      <Link href={`/work/${work.id}`} className="copper-button">Продолжить с закладки</Link>
    </section>
  )
}
