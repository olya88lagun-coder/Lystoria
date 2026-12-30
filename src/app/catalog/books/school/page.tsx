import { publicMetadata } from "@/lib/public-metadata"
import { getWork } from "@/lib/works"
import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"
import { BooksNavigation } from "@/components/books-navigation"
import { getAuthorForWork } from "@/lib/authors"
import { getBookOrigin } from "@/lib/book-origins"
import { catalogEntries } from "@/lib/catalog"
import { lessons } from "@/lib/school-lessons"
import { lessonHref } from "@/lib/story-links"
import { mediaUrl } from "@/lib/media-url"

export const metadata = publicMetadata({
  path: "/catalog/books/school",
  title: "Русская классика к уроку литературы — Листория",
  description: "Вопросы к началу книги, биографии писателей, истории создания и разборы по главам для семи произведений русской классики.",
  work: getWork("eugene-onegin"),
})

export default function SchoolPage() {
  const entries = catalogEntries()
  return <div className="catalog-page lesson-page">
    <nav className="catalog-breadcrumb" aria-label="Хлебные крошки">
      <Link href="/catalog">Каталог</Link><span>/</span><Link href="/catalog/books">Книги</Link><span>/</span>
      <span aria-current="page">К уроку</span>
    </nav>
    <header className="catalog-intro">
      <p className="story-eyebrow">К уроку литературы</p>
      <h1>Русская классика</h1>
      <p>Выберите книгу и сравните два отрывка из её начала. Сформулируйте ответ своими словами и сохраните его в дневнике. Закладка останется на месте.</p>
    </header>
    <BooksNavigation active="school" />
    <nav className="lesson-index" aria-label="Выбрать произведение">
      {lessons.map(({ id }) => <Link key={id} href={`/catalog/books/school#${id}`}>{getAuthorForWork(id)?.sortName}{(getAuthorForWork(id)?.bookIds.length ?? 0) > 1 && " · " + getWork(id)?.title}</Link>)}
    </nav>
    {lessons.map(({ id, question }) => {
      const book = entries.find(item => item.status === "live" && item.workId === id)
      const author = getAuthorForWork(id)
      const origin = getBookOrigin(id)
      if (!book || !author || !origin) return null
      const profile = `/catalog/books/authors/${author.id}`
      const path = lessonHref(id)
      const jump = id === "hero-of-our-time" ? "К предисловию" : "К первой главе"
      return <article key={id} id={id} className="lesson" aria-labelledby={`lesson-${id}`}>
        <img className="lesson-cover" src={mediaUrl(book.coverSrc)} alt="" width={140} height={196} loading="lazy" />
        <div className="lesson-heading">
          <Link href={profile} aria-label={`Биография · ${author.name}`}>{author.name}</Link>
          <h2 id={`lesson-${id}`}><Link href={path}>{book.title}</Link></h2>
          <p>{book.coverage}</p>
        </div>
        <div className="lesson-question">
          <h3>Вопрос {jump.toLowerCase()}</h3>
          <p>{question}</p>
          <Link className="lesson-read" href={path} aria-label={`${jump} · ${book.title}`}><BookOpen size={18} aria-hidden />{jump}</Link>
        </div>
        <Link className="lesson-history" href={`${profile}#history-${id}`}>
          <span>История создания</span>
          <strong>{origin.title} <ArrowRight size={17} aria-hidden /></strong>
        </Link>
      </article>
    })}
    <Link className="all-writers" href="/catalog/books/authors">Все авторы и истории создания <ArrowRight size={18} aria-hidden /></Link>
  </div>
}
