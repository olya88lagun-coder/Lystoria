import Link from "next/link"
import { ArrowUpRight, Check, Plus } from "lucide-react"
import { BookCover } from "./book-cover"
import type { CatalogEntry } from "@/lib/catalog"
import { catalogReadinessLabel } from "@/lib/catalog"
import { getAuthorForWork } from "@/lib/authors"

const kindLabels = { book: "Книга", film: "Фильм", series: "Сериал" }
export const levelLabels = { card: "Базовая карточка", guide: "Путеводитель", world: "Рисованный мир" }

export function CatalogCard({ entry, access, onShelf, shelfReady, onAdd }: {
  entry: CatalogEntry
  access: string
  onShelf: boolean
  shelfReady: boolean
  onAdd: () => void
}) {
  const author = entry.kind === "book" && entry.workId ? getAuthorForWork(entry.workId) : undefined
  return (
    <article className="catalog-card">
      <Link href={`/work/${entry.workId}`} className="catalog-card-cover" aria-label={`Открыть «${entry.title}»`}>
        <BookCover title={entry.title} author={entry.author} tone={entry.coverTone} coverSrc={entry.coverSrc} compact />
      </Link>
      <div className="catalog-card-copy">
        <div className="catalog-identification">
        <p className={`catalog-readiness catalog-readiness-${entry.worldReadiness ?? "guide"}`}>{entry.worldReadiness === "ready" && <Check size={14} aria-hidden="true" />}{catalogReadinessLabel(entry)}</p>
        <p className="catalog-card-meta">{kindLabels[entry.kind]}{entry.year ? ` · ${entry.year}` : ""}{entry.genre ? ` · ${entry.genre}` : ""}</p>
        <h3><Link href={`/work/${entry.workId}`}>{entry.title}</Link></h3>
        {entry.author && <p className="catalog-card-author">{author ? <Link href={`/catalog/books/authors/${author.id}`}>{entry.author}</Link> : entry.author}</p>}
        </div>
        <details className="catalog-more">
        <summary>Что внутри</summary>
        <p className="catalog-card-blurb">{entry.blurb}</p>
        {entry.coverage && <p className="catalog-coverage">{entry.coverage}</p>}
        <div className="catalog-card-materials" aria-label={`Подготовлено для «${entry.title}»`}>
          <span className="catalog-level">{levelLabels[entry.level]}</span>
          {entry.materials.filter(material => material !== levelLabels[entry.level]).map(material => <span key={material}>{material}</span>)}
        </div>
        {entry.level === "guide" && <p className="catalog-card-note">Рисованный мир пока не создан.</p>}
        {entry.level === "card" && <p className="catalog-card-note">Полный мир и подготовленный разбор сюжета пока не добавлены.</p>}
        </details>
        <p className="catalog-card-access">{access}</p>
        <div className="catalog-card-actions">
          <Link href={`/work/${entry.workId}`} className="catalog-open">Открыть <ArrowUpRight size={16} aria-hidden="true" /></Link>
          {onShelf ? <Link href="/room" className="catalog-on-shelf"><Check size={15} aria-hidden="true" />На моей полке</Link> : <button type="button" onClick={onAdd} disabled={!shelfReady} aria-label={`Добавить «${entry.title}» на полку`}><Plus size={16} aria-hidden="true" />На полку</button>}
        </div>
      </div>
    </article>
  )
}
