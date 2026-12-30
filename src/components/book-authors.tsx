import Link from "next/link"
import { getBookOrigin } from "@/lib/book-origins"
import { authors, authorBooks, type Author } from "@/lib/authors"
import { BooksNavigation } from "./books-navigation"
import { BookCover } from "./book-cover"
import { lessons } from "@/lib/school-lessons"
import { charactersHref, lessonHref } from "@/lib/story-links"
import { mediaUrl } from "@/lib/media-url"
import { ZoomableImage } from "./zoomable-image"

function AuthorPortrait({ author, eager = false, zoomable = false }: { author: Author; eager?: boolean; zoomable?: boolean }) {
  const src = mediaUrl(`/brand/authors/${author.id}.webp`) ?? `/api/media/brand/authors/${author.id}.webp`
  const alt = `Рисованный портрет: ${author.name}`
  if (zoomable) {
    return (
      <ZoomableImage
        src={src}
        alt={alt}
        caption={author.name}
        width={640}
        height={800}
        loading={eager ? "eager" : "lazy"}
        imgClassName="author-portrait"
        className="author-portrait-zoom"
      />
    )
  }
  return <img src={src} width={640} height={800} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className="author-portrait" />
}

function AuthorBreadcrumb({ name }: { name?: string }) {
  return <nav className="catalog-breadcrumb" aria-label="Хлебные крошки">
    <Link href="/catalog">Каталог</Link><span>/</span><Link href="/catalog/books">Книги</Link><span>/</span>
    {name ? <><Link href="/catalog/books/authors">Авторы</Link><span>/</span><span aria-current="page">{name}</span></> : <span aria-current="page">Авторы</span>}
  </nav>
}

export function AuthorsDirectory() {
  return <div className="catalog-page authors-page">
    <AuthorBreadcrumb />
    <header className="catalog-intro">
      <p className="story-eyebrow">За каждой книгой — человек</p>
      <h1>Авторы</h1>
      <p>Откуда взялся замысел книги? Загляните в письма, рукописи и первые издания. У каждого автора есть биография, история создания книги и вопросы для чтения.</p>
    </header>
    <BooksNavigation active="authors" />
    <p className="authors-count">{authors.length} авторов · По алфавиту фамилий</p>
    <div className="authors-grid">{authors.map(author => {
      return <article className="author-directory-entry" key={author.id}>
        <div>
          <p className="author-lifespan" aria-label={`Годы жизни: ${author.years}`}>{author.years}</p>
          <p className="author-meta">{author.country}</p>
          <h2><Link href={`/catalog/books/authors/${author.id}`}>{author.name}</Link></h2>
          <p>{author.introduction}</p>
          <Link href={`/catalog/books/authors/${author.id}`} className="author-read-link" aria-label={`Об авторе: ${author.name}`}>Биография и книги <span aria-hidden="true">↗</span></Link>
          {authorBooks(author.id).map(book => getBookOrigin(book.id) && (
            <Link key={book.id} className="author-origin-shortcut" href={`/catalog/books/authors/${author.id}#history-${book.id}`}>
              Как создавалась книга «{book.title}»
            </Link>
          ))}
        </div>
        <Link href={`/catalog/books/authors/${author.id}`} className="author-directory-portrait" aria-label={`Портрет и биография: ${author.name}`}><AuthorPortrait author={author} /></Link>
      </article>
    })}</div>
  </div>
}

function Sources({ label, items }: { label: string; items: Author["sources"] }) {
  return <details className="author-sources">
    <summary>{label}</summary>
    <ul>{items.map(source => <li key={source.url}>
      <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
    </li>)}</ul>
  </details>
}

export function AuthorProfile({ author }: { author: Author }) {
  const books = authorBooks(author.id)
  return <div className="catalog-page authors-page author-profile">
    <AuthorBreadcrumb name={author.name} />
    <header className="catalog-intro author-profile-hero">
      <div>
      <p className="story-eyebrow">Автор в Листории</p>
      <h1>{author.name}</h1>
      <p className="author-lifespan author-lifespan-hero" aria-label={`Годы жизни: ${author.years}`}>{author.years}</p>
      <p className="author-meta">{author.country}</p>
      <p className="author-profile-lead">{author.introduction}</p>
      <nav className="author-jump" aria-label="На странице автора">
        <Link href="#biography">Биография</Link>
        {books.map(book => getBookOrigin(book.id) && <Link key={book.id} href={`#history-${book.id}`}>
          История создания{books.length > 1 && ` «${book.title}»`}
        </Link>)}
        <Link href="#author-style-title">Вопросы к тексту</Link>
      </nav>
      </div>
      <figure><AuthorPortrait author={author} eager zoomable /><figcaption>Художественный портрет Листории · нажмите, чтобы увеличить</figcaption></figure>
    </header>
    <BooksNavigation active="authors" />
    <div className="author-reading paper-surface">
      <section id="biography" aria-labelledby="author-bio-title">
        <p className="story-kicker">Человек за страницами</p>
        <h2 id="author-bio-title">Биография</h2>
        <p className="author-lifespan author-lifespan-bio">{author.years} · {author.country}</p>
        {author.biography.map(paragraph => <p key={paragraph.slice(0, 48)}>{paragraph}</p>)}
        <Sources label="Источники биографии" items={author.sources} />
      </section>
      {books.map(book => {
        const origin = getBookOrigin(book.id)
        const people = charactersHref(book.id)
        const hasLesson = lessons.some(lesson => lesson.id === book.id)
        if (!origin) return null
        return <section key={book.id} id={`history-${book.id}`} className="book-origin" aria-labelledby={`title-${book.id}`}>
          <p className="story-kicker">История создания · «{book.title}»</p>
          <h2 id={`title-${book.id}`}>{origin.title}</h2>
          {origin.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <div className="origin-question">
            <h3>Вопрос к тексту</h3>
            <p>{origin.question}</p>
            {hasLesson && <div><Link href={lessonHref(book.id)}>
              Задание к первой главе <span aria-hidden="true">↗</span>
            </Link></div>}
            <Link href={`/work/${book.id}`}>Открыть «{book.title}» <span aria-hidden="true">↗</span></Link>
            {people && <div><Link href={people}>
              {book.id === "dead-souls" ? "Герои поэмы и их связи" : "Герои романа и их связи"} <span aria-hidden="true">↗</span>
            </Link></div>}
          </div>
          <Sources label="Источники об истории книги" items={origin.sources} />
        </section>
      })}
      <section aria-labelledby="author-style-title">
        <h2 id="author-style-title">На что обратить внимание при чтении</h2>
        <ul>{author.readingNotes.map(note => <li key={note}>{note}</li>)}</ul>
      </section>
    </div>
    <section className="author-books" aria-labelledby="author-books-title"><div><p className="story-eyebrow">Продолжить знакомство</p><h2 id="author-books-title">Книги в Листории</h2><p>Здесь только произведения, уже представленные в нашем каталоге.</p></div>
      <div className="author-book-list">{books.map(book => <article key={book.id}>
        <Link href={`/work/${book.id}`} className="author-book-cover" aria-label={`Открыть «${book.title}»`}><BookCover title={book.title} coverSrc={book.coverSrc} tone={book.coverTone ?? ""} compact /></Link>
        <div><p className="author-meta">{book.year} · {book.genre}</p><h3><Link href={`/work/${book.id}`}>{book.title}</Link></h3><p>{book.synopsis}</p><Link href={`/work/${book.id}`} className="copper-button">Открыть книгу <span aria-hidden="true">↗</span></Link></div>
      </article>)}</div>
    </section>
    <Link href="/catalog/books/authors" className="author-back-link">← Все авторы</Link>
  </div>
}
