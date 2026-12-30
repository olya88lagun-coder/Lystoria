import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { CrimeCharacters } from "@/components/crime-characters"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { publicMetadata } from "@/lib/public-metadata"
import { crimeCharactersHref, lessonHref } from "@/lib/story-links"
import { getWork } from "@/lib/works"
import "./characters.css"

const work = getWork("crime-and-punishment")!
const author = getAuthorForWork(work.id)!

export const metadata = publicMetadata({
  path: crimeCharactersHref,
  title: "Герои «Преступления и наказания» — имена, портреты и связи · Листория",
  description: "Кто такие Раскольников, Соня, Дуня и Разумихин? 15 героев романа Достоевского с портретами, краткими характеристиками и ссылками на главы. Можно выбрать, до какой главы вы дочитали.",
  work,
})

export default function CrimeCharactersPage() {
  return <div className="catalog-page character-index crime-people">
    <header className="cp-mast">
      <img src={mediaUrl(work.headerSrc)} fetchPriority="high" alt="" />
      <Link href={`/work/${work.id}`}><ArrowLeft size={17} aria-hidden /> К роману</Link>
      <p>Фёдор Достоевский · 1866</p>
      <h1>Герои романа <em>«Преступление и наказание»</em></h1>
    </header>
    <CrimeCharacters />
    <footer className="cp-sources">
      <p>Имена и эпизоды сверены по <a href="https://ilibrary.ru/text/69/index.html" target="_blank" rel="noreferrer">тексту романа в библиотеке Алексея Комарова <ArrowUpRight size={15} aria-hidden /></a>.
        {" "}Ссылки на главы открывают полный текст в новой вкладке. Портреты — иллюстрации Листории.</p>
      <nav aria-label="Ещё о романе">
        <Link href={`/work/${work.id}`}>К роману</Link>
        <Link href={lessonHref(work.id)}>К уроку по первой главе</Link>
        <Link href={`/catalog/books/authors/${author.id}#history-${work.id}`}>История создания</Link>
      </nav>
    </footer>
  </div>
}
