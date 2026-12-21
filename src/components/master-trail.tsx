"use client"

import { useState } from "react"
import { ArrowUpRight, Feather } from "lucide-react"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { openReadingView as openView } from "./reading-screens"

export const chapterName = (n: number) => n === 33 ? "Эпилог" : `Глава ${n}`

/** Revisiting an essay is distinct from moving the spoiler boundary. */
export function ChapterTrail({ data }: { data: WorldClientPayload }) {
  const { state } = useStore()
  const [all, showAll] = useState(false)
  const leaves = data.leaves ?? []
  const current = leaves.at(-1)
  if (!current) return null
  const written = new Set(state.notes.flatMap(note => !note.deletedAt && note.workId === data.workId &&
    note.bookmark.kind === "chapter" ? [note.bookmark.index] : []))
  const stops = leaves.slice().reverse()
  return <section className="book-trail" aria-label="Прочитанные главы">
    <header>
      <h2>По следам чтения</h2>
      {stops.length > 3 && <button className="reading-link" aria-expanded={all} onClick={() => showAll(!all)}>
        {all ? "Свернуть" : current.chapter === 33 ? "Все главы и эпилог" : `Все главы · ${stops.length}`}
      </button>}
    </header>
    <div className="book-stops">
      {(all ? stops : stops.slice(0, 3)).map(stop => {
        const place = data.unlocked.places.find(p => p.id === stop.placeId)
        return <button className="book-stop" key={stop.chapter} onClick={() => openView("scenes", String(stop.chapter))}>
          <img src={mediaUrl(place?.imageSrc)} alt="" loading="lazy" />
          <span><small>{chapterName(stop.chapter)} {written.has(stop.chapter) && <Feather aria-label="Есть запись" size={13} />}</small>
            {stop.title}</span>
          <ArrowUpRight size={17} />
        </button>
      })}
    </div>
    {current.thread > 0 && <aside className="book-echo">
      <p className="edition-kicker">Перекличка · {chapterName(current.thread)}</p>
      <p>{current.echo}</p>
      <button className="reading-link" onClick={() => openView("scenes", String(current.thread))}>
        Вернуться к сцене <ArrowUpRight size={17} />
      </button>
    </aside>}
  </section>
}
