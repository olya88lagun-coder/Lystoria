import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { AnnaCharacters } from "@/components/anna-characters"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { publicMetadata } from "@/lib/public-metadata"
import { annaCharactersHref, lessonHref } from "@/lib/story-links"
import { getWork } from "@/lib/works"
import "./characters.css"

const work = getWork("anna-karenina")!
const author = getAuthorForWork(work.id)!

export const metadata = publicMetadata({
  path: annaCharactersHref,
  title: "Герои «Анны Карениной» — кто кому приходится · Листория",
  description: "Кто такие Долли, Кити и Натали? Почему у братьев Левиных и Кознышева разные фамилии? Имена, портреты и родственные связи героев романа Толстого с выбором части и главы.",
  work,
})

export default function AnnaCharactersPage() {
  return <div className="catalog-page character-index ak-people">
    <header className="cp-mast">
      <img src={mediaUrl(work.headerSrc)} fetchPriority="high" alt="" />
      <Link href={`/work/${work.id}`}><ArrowLeft size={17} aria-hidden /> К роману</Link>
      <p>Лев Толстой · Восемь частей</p>
      <h1>Герои романа <em>«Анна Каренина»</em></h1>
    </header>
    <AnnaCharacters />
    <footer className="cp-sources">
      <p>В ссылках римской цифрой указана часть, арабской — глава. Текст откроется в новой вкладке.
        {" "}Полное собрание сочинений Льва Толстого,{" "}
        <a href="https://tolstoy.ru/online/90/18/" target="_blank" rel="noreferrer">том 18 <ArrowUpRight size={15} aria-hidden /></a> и{" "}
        <a href="https://tolstoy.ru/online/90/19/" target="_blank" rel="noreferrer">том 19 <ArrowUpRight size={15} aria-hidden /></a>.
        {" "}Портреты — иллюстрации Листории.</p>
      <nav aria-label="Ещё о романе">
        <Link href={`/work/${work.id}`}>К роману</Link>
        <Link href={lessonHref(work.id)}>К уроку по первой главе</Link>
        <Link href={`/catalog/books/authors/${author.id}#history-${work.id}`}>История создания</Link>
      </nav>
    </footer>
  </div>
}
