"use client"

import Link from "next/link"
import { Bookmark, BookmarkCheck } from "lucide-react"
import { useStore } from "@/lib/store"
import { personalShelf } from "@/lib/personal-shelf"
import { trackStory } from "@/lib/story-events"
import type { Work } from "@/lib/types"

const shelves = { book: ["books", "Книги"], film: ["films", "Фильмы"], series: ["series", "Сериалы"] }

export function WorkShelfButton({ work }: { work: Work }) {
  const { state, ready, patchProgress } = useStore()
  // Notes and conversations put a story on the shelf even without an explicit bookmark.
  const saved = ready && personalShelf(state).some(item => item.id === work.id)
  return saved ? (
    <Link className="work-save" href="/room" prefetch={false} aria-label={`«${work.title}» на полке. Открыть мою полку`}>
      <BookmarkCheck size={17} aria-hidden />На полке
    </Link>
  ) : (
    <button type="button" className="work-save" disabled={!ready} aria-label={`Добавить «${work.title}» на полку`}
      onClick={() => {
        if (!ready || state.progress[work.id]) return
        patchProgress(work.id, { status: "want" })
        trackStory("work_add")
      }}><Bookmark size={17} aria-hidden />На полку</button>
  )
}

export function WorkTrail({ work, school = false }: { work: Work; school?: boolean }) {
  const [path, label] = shelves[work.kind]
  return <div className={school ? "school-breadcrumb work-trail" : "master-breadcrumb work-trail"}>
    <nav aria-label="Хлебные крошки">
      <Link href="/catalog">Каталог</Link><span aria-hidden>/</span><Link href={`/catalog/${path}`}>{label}</Link>
      <span aria-current="page">{work.title}</span>
    </nav>
    <WorkShelfButton work={work} />
  </div>
}
