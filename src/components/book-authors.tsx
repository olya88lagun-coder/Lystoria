import Link from "next/link"
import { authors, authorBooks, type Author } from "@/lib/authors"
import { BooksNavigation } from "./books-navigation"
import { BookCover } from "./book-cover"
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
      <p>Познакомьтесь с писателями, чьи книги есть в Листории. Краткая биография и несколько наблюдений помогут внимательнее прочитать знакомую историю.</p>
    </header>
    <BooksNavigation active="authors" />
    <p className="authors-count">Писателей в каталоге: {authors.length} · По алфавиту фамилий</p>
    <div className="authors-grid">{authors.map(author => {
      return <article className="author-directory-entry" key={author.id}>
        <div>
          <p className="author-lifespan" aria-label={`Годы жизни: ${author.years}`}>{author.years}</p>
          <p className="author-meta">{author.country}</p>
          <h2><Link href={`/catalog/books/authors/${author.id}`}>{author.name}</Link></h2>
          <p>{author.introduction}</p>
          <Link href={`/catalog/books/authors/${author.id}`} className="author-read-link" aria-label={`Об авторе: ${author.name}`}>Биография и книги <span aria-hidden="true">↗</span></Link>
        </div>
        <Link href={`/catalog/books/authors/${author.id}`} className="author-directory-portrait" aria-label={`Портрет и биография: ${author.name}`}><AuthorPortrait author={author} /></Link>
      </article>
    })}</div>
  </div>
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
      </div>
      <figure><AuthorPortrait author={author} eager zoomable /><figcaption>Художественный портрет Листории · нажмите, чтобы увеличить</figcaption></figure>
    </header>
    <BooksNavigation active="authors" />
    <div className="author-reading paper-surface">
      <section aria-labelledby="author-bio-title">
        <p className="story-kicker">Человек за страницами</p>
        <h2 id="author-bio-title">Биография</h2>
        <p className="author-lifespan author-lifespan-bio">{author.years} · {author.country}</p>
        {author.biography.map(paragraph => <p key={paragraph.slice(0, 48)}>{paragraph}</p>)}
      </section>
      <section aria-labelledby="author-style-title"><h2 id="author-style-title">На что обратить внимание при чтении</h2><ul>{author.readingNotes.map(note => <li key={note}>{note}</li>)}</ul><p className="author-editorial-note">Наблюдения редакции Листории — ориентиры для собственного чтения.</p></section>
      <details className="author-sources"><summary>Источники биографии</summary><ul>{author.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul></details>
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
