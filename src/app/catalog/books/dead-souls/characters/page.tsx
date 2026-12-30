import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { SoulsCharacters } from "@/components/souls-characters"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { publicMetadata } from "@/lib/public-metadata"
import { soulsTextUrl } from "@/lib/souls-chapters"
import { soulsCharactersHref, lessonHref } from "@/lib/story-links"
import { getWork } from "@/lib/works"
import "./characters.css"

const work = getWork("dead-souls")!
const author = getAuthorForWork(work.id)!

export const metadata = publicMetadata({
  path: soulsCharactersHref,
  title: "Герои «Мёртвых душ» — характеристики и порядок визитов Чичикова · Листория",
  description: "Герои первого тома «Мёртвых душ» Гоголя. В каком порядке Чичиков посещает помещиков и как проходят сделки? 15 карточек с характеристиками, связями и ссылками на главы.",
  work,
})

export default function SoulsCharactersPage() {
  return <div className="catalog-page character-index souls-people">
    <header className="cp-mast">
      <img src={mediaUrl(work.headerSrc)} fetchPriority="high" alt="" />
      <Link href={`/work/${work.id}`}><ArrowLeft size={17} aria-hidden /> К поэме</Link>
      <p>Николай Гоголь · Том первый</p>
      <h1>Герои поэмы <em>«Мёртвые души»</em></h1>
    </header>
    <SoulsCharacters />
    <footer className="cp-sources">
      <p>Имена и встречи сверены по <a href={soulsTextUrl} target="_blank" rel="noreferrer">первому тому поэмы в Викитеке <ArrowUpRight size={15} aria-hidden /></a>.
        {" "}Ссылки открывают главы в новой вкладке. Портреты — иллюстрации Листории.</p>
      <nav aria-label="Ещё о поэме">
        <Link href={`/work/${work.id}`}>К поэме</Link>
        <Link href={lessonHref(work.id)}>К уроку по первой главе</Link>
        <Link href={`/catalog/books/authors/${author.id}#history-${work.id}`}>История создания</Link>
      </nav>
    </footer>
  </div>
}
