import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { LessonAnswer, LessonClubLink } from "@/components/lesson-answer"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { publicMetadata } from "@/lib/public-metadata"
import { lessons } from "@/lib/school-lessons"
import { lessonHref } from "@/lib/story-links"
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
    title: `«${work.title}», глава 1 · ${lesson.title} — Листория`,
    description: lesson.question,
  })
}

export default async function LessonPage({ params }: Props) {
  const { id } = await params
  const { lesson, work, author } = lessonFor(id)
  return <article className="catalog-page chapter-lesson">
    <a href={`/catalog/books/school#${id}`} className="lesson-back">
      <ArrowLeft size={18} aria-hidden /> К уроку
    </a>
    <header className="lesson-mast">
      <img src={mediaUrl(work.coverSrc)} alt="" width={104} height={146} />
      <div>
        <p>{work.author} · Глава 1</p>
        <h1>{work.title}</h1>
        <Link href={`/catalog/books/authors/${author.id}#history-${id}`}>История создания</Link>
      </div>
    </header>
    <div className="lesson-spread">
      <section className="lesson-lines" aria-label="Отрывки из первой главы">
        {lesson.passages.map(([label, excerpt]) => <figure key={label}>
          <figcaption>{label}</figcaption>
          <blockquote>{excerpt}</blockquote>
        </figure>)}
        <a href={lesson.url} target="_blank" rel="noreferrer">
          Читать первую главу <ArrowUpRight size={17} aria-hidden />
          <span className="sr-only">в новой вкладке</span>
        </a>
        <small>{lesson.source}</small>
        {id === "eugene-onegin" && <LessonClubLink>Обсудить в книжном клубе · 10 минут <ArrowUpRight size={17} aria-hidden /></LessonClubLink>}
      </section>
      <section className="lesson-task" aria-labelledby="lesson-title">
        <h2 id="lesson-title">{lesson.title}</h2>
        <p>{lesson.question}</p>
        <details>
          <summary>Подсказка</summary>
          <p>{lesson.hint}</p>
        </details>
        <LessonAnswer key={id} workId={id} />
      </section>
    </div>
  </article>
}
