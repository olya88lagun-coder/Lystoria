import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { CopyInvitation } from "@/components/copy-invitation"
import { LessonAnswer, LessonClubLink } from "@/components/lesson-answer"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { publicMetadata } from "@/lib/public-metadata"
import { lessons } from "@/lib/school-lessons"
import { charactersHref, lessonHref } from "@/lib/story-links"
import { getWork } from "@/lib/works"
import "./lesson.css"

type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return lessons.map(({ id }) => ({ id }))
}

function lessonFor(id: string) {
  const lesson = lessons.find(entry => entry.id === id)
  const work = getWork(id)
  const author = getAuthorForWork(id)
  if (!lesson || !work || !author) notFound()
  return { work, author, lesson }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const { work, lesson } = lessonFor(id)
  return publicMetadata({
    path: lessonHref(id),
    work,
    title: id === "eugene-onegin"
      ? "Евгений Онегин, глава 1 — разбор первых двух строф · Листория"
      : `«${work.title}», ${id === "hero-of-our-time" ? "предисловие" : "глава 1"} · ${lesson.title} — Листория`,
    description: lesson.question,
  })
}

export default async function LessonPage({ params }: Props) {
  const { id } = await params
  const { lesson, work, author } = lessonFor(id)
  const people = charactersHref(id)
  return <article className="catalog-page chapter-lesson">
    <nav className="lesson-nav" aria-label="Вернуться из задания">
      <Link href={`/work/${id}`} className="lesson-back">
        <ArrowLeft size={18} aria-hidden /> К обложке
      </Link>
      <a href={`/catalog/books/school#${id}`} className="lesson-back">К уроку</a>
    </nav>
    <header className="lesson-mast">
      <img src={mediaUrl(work.coverSrc)} alt="" width={104} height={146} />
      <div>
        <p>{work.author} · {id === "hero-of-our-time" ? "Предисловие" : "Глава 1"}</p>
        <h1>{work.title}</h1>
        <Link href={`/catalog/books/authors/${author.id}#history-${id}`}>История создания</Link>
      </div>
    </header>
    <div className="lesson-spread">
      <header className="lesson-task lesson-prompt">
        <h2 id="lesson-title">{lesson.title}</h2>
        <p>{lesson.question}</p>
      </header>
      <section className="lesson-lines" aria-label={id === "hero-of-our-time" ? "Отрывки из предисловия" : "Отрывки из первой главы"}>
        {lesson.passages.map(([label, excerpt]) => <figure key={label}>
          <figcaption>{label}</figcaption>
          <blockquote>{excerpt}</blockquote>
        </figure>)}
        <a href={lesson.url} target="_blank" rel="noreferrer">
          Читать {id === "hero-of-our-time" ? "предисловие" : "первую главу"} <ArrowUpRight size={17} aria-hidden />
          <span className="sr-only">в новой вкладке</span>
        </a>
        <small>{lesson.source}</small>
        {people && <div><Link href={people}>
          {id === "dead-souls" ? "Герои поэмы и их связи" : "Герои романа и их связи"} <ArrowUpRight size={17} aria-hidden />
        </Link></div>}
        {id === "eugene-onegin" && <CopyInvitation destination="onegin_lesson" />}
      </section>
      <section className="lesson-task lesson-response" aria-labelledby="lesson-title">
        <details>
          <summary>Подсказка</summary>
          <p>{lesson.hint}</p>
        </details>
        <LessonAnswer key={id} workId={id} />
        {id === "eugene-onegin" && <div className="lesson-reading">
          <details>
            <summary>Сверить ответ · Разбор двух строф</summary>
            <p>«Мой дядя» — так думает Онегин. Первую строфу мы слышим его голосом. Только в начале второй рассказчик поясняет, чьи это мысли.</p>
            <p>Мысленно переставьте «Так думал молодой повеса» в начало главы. Тогда мы сразу увидим молодого человека в дороге. У Пушкина мы сперва слышим его раздражение и лишь потом узнаём, кому оно принадлежит.</p>
          </details>
          <p>Онегин уже сидит у постели дяди или только представляет, каково это будет?</p>
          <LessonClubLink>Обсудить в книжном клубе · 10 минут <ArrowUpRight size={17} aria-hidden /></LessonClubLink>
        </div>}
      </section>
    </div>
  </article>
}
