import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"
import { BooksNavigation } from "@/components/books-navigation"
import { getAuthorForWork } from "@/lib/authors"
import { getBookOrigin } from "@/lib/book-origins"
import { catalogEntries } from "@/lib/catalog"
import { mediaUrl } from "@/lib/media-url"

export const metadata: Metadata = {
  title: "Русская классика к уроку литературы — Листория",
  description: "Вопросы к первой главе, биографии писателей, истории создания и разборы по главам для пяти произведений русской классики.",
}

const lessons = [
  {
    id: "eugene-onegin",
    question: "Кто говорит о дяде в первой строфе? Найдите во второй строфе слова, по которым слышно, что рассказчик уже смотрит на героя со стороны.",
  },
  {
    id: "dead-souls",
    question: "Двое напротив гостиницы прикидывают, доедет ли колесо брички до Москвы и до Казани. Что мы к этому моменту знаем о самом пассажире?",
  },
  {
    id: "crime-and-punishment",
    question: "Раскольникову удалось разминуться с хозяйкой на лестнице. Чего он опасался? Сравните объяснение рассказчика с тем, что герой говорит себе по дороге к мосту.",
  },
  {
    id: "anna-karenina",
    question: "Стива вспоминает ссору с женой. Какими словами рассказчик описывает его улыбку? Как на неё реагирует Долли?",
  },
  {
    id: "master-and-margarita",
    question: "На Патриарших прудах стоит жара, а в тени лип никого нет. Найдите в описании аллеи повторы. Какое чувство они у вас вызывают?",
  },
]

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
      <p>Откройте первую главу в своей книге. Выберите две-три строки, которые помогут ответить на вопрос, и объясните свой выбор. А если интересно, с чего начинал сам писатель, загляните в историю создания.</p>
    </header>
    <BooksNavigation active="school" />
    <nav className="lesson-index" aria-label="Выбрать писателя">
      {lessons.map(({ id }) => <a key={id} href={`#${id}`}>{getAuthorForWork(id)?.sortName}</a>)}
    </nav>
    {lessons.map(({ id, question }) => {
      const book = entries.find(item => item.status === "live" && item.workId === id)
      const author = getAuthorForWork(id)
      const origin = getBookOrigin(id)
      if (!book || !author || !origin) return null
      const profile = `/catalog/books/authors/${author.id}`
      const path = `/work/${id}?tab=path`
      return <article key={id} id={id} className="lesson" aria-labelledby={`lesson-${id}`}>
        <img className="lesson-cover" src={mediaUrl(book.coverSrc)} alt="" width={140} height={196} loading="lazy" />
        <div className="lesson-heading">
          <Link href={profile} aria-label={`Биография · ${author.name}`}>{author.name}</Link>
          <h2 id={`lesson-${id}`}><Link href={path}>{book.title}</Link></h2>
          <p>{book.coverage}</p>
        </div>
        <div className="lesson-question">
          <h3>Вопрос к первой главе</h3>
          <p>{question}</p>
          <Link className="lesson-read" href={path} aria-label={`К главам · ${book.title}`}><BookOpen size={18} aria-hidden />К главам</Link>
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
