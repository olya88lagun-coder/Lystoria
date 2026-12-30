"use client"

import Link from "next/link"
import { useId, useRef, useState } from "react"
import { ArrowUpRight, Bookmark, BookmarkCheck, Check, ChevronRight, X } from "lucide-react"
import { catalogReadinessLabel, type CatalogEntry } from "@/lib/catalog"
import { catalogRuntime, catalogScope, catalogVisit, invitations } from "@/lib/catalog-story"
import { lessons } from "@/lib/school-lessons"
import { getAuthorForWork } from "@/lib/authors"
import { getWork } from "@/lib/works"
import { crimeCharactersHref, kindName } from "@/lib/story-links"
import { mediaUrl } from "@/lib/media-url"
import { trackStory } from "@/lib/story-events"
import type { WorkProgress } from "@/lib/types"

export const levelLabels = { card: "Базовая карточка", guide: "Путеводитель", world: "Рисованный мир" }

export function CatalogCard({ entry, access, onShelf, shelfReady, onAdd, progress, restricted }: {
  entry: CatalogEntry
  access: string
  onShelf: boolean
  shelfReady: boolean
  onAdd: () => void
  progress?: WorkProgress
  restricted?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [showArt, setShowArt] = useState(false)
  const author = entry.kind === "book" && entry.workId ? getAuthorForWork(entry.workId) : undefined
  const scope = catalogScope(entry)
  const lesson = author && lessons.some(item => item.id === entry.workId)
  const work = entry.workId ? getWork(entry.workId) : undefined
  const visit = catalogVisit(entry, progress)
  const name = `«${entry.title}»${entry.year ? ` (${entry.year})` : ""}`
  const cover = mediaUrl(entry.coverSrc)
  const meta = [kindName[entry.kind], entry.year, catalogRuntime(entry)].filter(Boolean).join(" · ")
  const invite = invitations[entry.workId ?? ""] ?? entry.blurb
  const materials = Array.from(new Set([levelLabels[entry.level], ...entry.materials]))
  function leavePreview(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) dialog.current?.close()
  }

  const open = () => {
    setShowArt(true)
    dialog.current?.showModal()
    if (dialog.current) dialog.current.scrollTop = 0
    trackStory("catalog_preview")
  }

  function actions(inPreview: boolean) {
    return <div className="story-tile-actions">
      <Link href={visit.href} prefetch={false} className="catalog-open"
        aria-label={`${visit.action} · ${name}`}
        onClick={event => {
          if (inPreview) leavePreview(event)
          if (visit.action === "Продолжить") trackStory("story_resume")
          if (visit.action === "Обсудить финал") trackStory("fox_open")
        }}>{visit.action}<ArrowUpRight size={17} aria-hidden /></Link>
      {onShelf ? <Link href="/room" prefetch={false} className="tile-saved" aria-label={`${name} на полке. Открыть мою полку`}
        onClick={inPreview ? leavePreview : undefined}><BookmarkCheck size={17} aria-hidden />На полке</Link>
        : <button type="button" onClick={onAdd} disabled={!shelfReady} aria-label={`Добавить ${name} на полку`}><Bookmark size={17} aria-hidden />На полку</button>}
    </div>
  }

  return <article className="story-tile" aria-label={`${kindName[entry.kind]} ${name}`}>
    <div className="tile-intro">
      <Link href={`/work/${entry.workId}`} prefetch={false} className="tile-cover" aria-label={`Открыть «${entry.title}»`}>
        {cover ? <img src={cover} width={136} height={194} alt="" loading="lazy" decoding="async" /> : <span>{entry.title}</span>}
        {onShelf && <i aria-hidden />}
      </Link>
      <div className="tile-copy">
        <p className="tile-meta">{meta}</p>
        <h3 data-long={entry.title.length > 18}><Link href={`/work/${entry.workId}`} prefetch={false}>{entry.title}</Link></h3>
        {entry.author && <p className="tile-author">{author ? <Link href={`/catalog/books/authors/${author.id}`}>{entry.author}</Link> : entry.author}</p>}
        {scope && <p className="tile-scope">{scope}</p>}
        <p className="tile-readiness" data-depth={entry.worldReadiness}>{entry.worldReadiness === "ready" && <Check size={15} aria-hidden />}{catalogReadinessLabel(entry)}</p>
      </div>
    </div>
    {visit.position ? <div className="tile-position">
      <p><Bookmark size={15} aria-hidden />{visit.position}</p>
      {visit.percent !== null && <progress max={100} value={visit.percent} aria-label="Путь по истории" />}
    </div> : <p className="tile-question">{invite}</p>}
    {restricted && <p className="tile-limits">Закладка и заметки доступны. Для мира нужен отдельный доступ.</p>}
    <div className="tile-facts">
      <span>{entry.genre}</span>
      <button type="button" aria-label={`Что внутри ${name}`} aria-haspopup="dialog" onClick={open}>Что внутри<ChevronRight size={16} aria-hidden /></button>
    </div>
    {actions(false)}
    <dialog ref={dialog} className="story-sheet" aria-labelledby={titleId} onClose={() => setShowArt(false)}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="story-sheet-paper">
        <header>
          {showArt && <img alt="" src={mediaUrl(work?.headerSrc ?? entry.coverSrc)} />}
          <button type="button" className="sheet-close" aria-label="Закрыть" onClick={() => dialog.current?.close()}><X size={22} aria-hidden /></button>
          <p>{meta}</p>
          <h2 id={titleId}>{entry.title}</h2>
          <p>{[entry.author, entry.genre].filter(Boolean).join(" · ")}</p>
        </header>
        <div className="sheet-text">
          <p className="sheet-intro">{entry.blurb}</p>
          {entry.coverage && <p className="sheet-coverage">{entry.coverage}</p>}
          {author && <nav className="sheet-reading" aria-label={`Материалы к книге ${name}`}>
            <Link href={`/catalog/books/authors/${author.id}`} onClick={leavePreview}>Биография</Link>
            <Link href={`/catalog/books/authors/${author.id}#history-${entry.workId}`} onClick={leavePreview}>История создания</Link>
            {entry.workId === "crime-and-punishment" && <Link href={crimeCharactersHref} onClick={leavePreview}>Герои и связи</Link>}
            {lesson && <Link href={`/catalog/books/school#${entry.workId}`} onClick={leavePreview}>К уроку</Link>}
          </nav>}
          <h3>Что внутри</h3>
          <ul>{materials.map(material => <li key={material}><Check size={15} aria-hidden />{material}</li>)}</ul>
          {entry.level === "guide" && <p>Рисованный мир пока не создан.</p>}
          {entry.level === "card" && <p>Полный мир и разбор сюжета пока не добавлены.</p>}
          <p className="sheet-access">{access}</p>
          {visit.position && <p className="sheet-progress">{visit.position}</p>}
        </div>
        {actions(true)}
      </div>
    </dialog>
  </article>
}
