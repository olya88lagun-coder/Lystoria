import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { MasterCharacters } from "@/components/master-characters"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { publicMetadata } from "@/lib/public-metadata"
import { moonChapterUrl } from "@/lib/master-book-chapters"
import { masterCharactersHref, lessonHref } from "@/lib/story-links"
import { getWork } from "@/lib/works"
import "./characters.css"

const work = getWork("master-and-margarita")!
const author = getAuthorForWork(work.id)!

export const metadata = publicMetadata({
  path: masterCharactersHref,
  title: "Герои «Мастера и Маргариты» — Москва и Ершалаим по главам · Листория",
  description: "Кто такой Фагот и кто записывает слова Иешуа? 30 героев романа Булгакова, их имена, портреты и связи. Выберите город и прочитанную главу, чтобы избежать спойлеров.",
  work,
})

export default function MasterCharactersPage() {
  return <div className="catalog-page character-index mm-people">
    <header className="cp-mast">
      <img src={mediaUrl("/places/master-and-margarita/header-1536.webp")} fetchPriority="high" alt="" />
      <Link href={`/work/${work.id}`}><ArrowLeft size={17} aria-hidden /> К роману</Link>
      <p>Михаил Булгаков · Два города</p>
      <h1>Герои романа <em>«Мастер и Маргарита»</em></h1>
    </header>
    <MasterCharacters />
    <footer className="cp-sources">
      <p>Имена и события сверены по <a href={moonChapterUrl(1)} target="_blank" rel="noreferrer">
        окончательной редакции романа <ArrowUpRight size={15} aria-hidden /></a>.
        {" "}Ссылки на главы открываются в новой вкладке. Портреты — иллюстрации Листории.</p>
      <nav aria-label="Ещё о романе">
        <Link href={`/work/${work.id}`}>К роману</Link>
        <Link href={lessonHref(work.id)}>К уроку по первой главе</Link>
        <Link href={`/catalog/books/authors/${author.id}#history-${work.id}`}>История создания</Link>
      </nav>
    </footer>
  </div>
}
