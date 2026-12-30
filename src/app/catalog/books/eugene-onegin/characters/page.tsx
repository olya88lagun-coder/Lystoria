import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { OneginCharacters } from "@/components/onegin-characters"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { publicMetadata } from "@/lib/public-metadata"
import { oneginCharactersHref, lessonHref } from "@/lib/story-links"
import { getWork } from "@/lib/works"
import "./characters.css"

const work = getWork("eugene-onegin")!
const author = getAuthorForWork(work.id)!

export const metadata = publicMetadata({
  path: oneginCharactersHref,
  title: "Герои «Евгения Онегина» — характеристики и связи по главам · Листория",
  description: "Онегин, Татьяна, Ленский, Ольга и ещё девять героев романа Пушкина. Краткие характеристики, связи и ссылки на главы с указанием строф. Выберите, до какой главы вы дочитали.",
  work,
})

export default function OneginCharactersPage() {
  return <div className="catalog-page character-index onegin-people">
    <header className="cp-mast">
      <img src={mediaUrl(work.headerSrc)} fetchPriority="high" alt="" />
      <Link href={`/work/${work.id}`}><ArrowLeft size={17} aria-hidden /> К роману</Link>
      <p>Александр Пушкин · Роман в стихах</p>
      <h1>Герои романа <em>«Евгений Онегин»</em></h1>
    </header>
    <OneginCharacters />
    <footer className="cp-sources">
      <p>Рядом с номером главы римскими цифрами указаны строфы. Ссылки открывают нужную главу в{" "}
        <a href="https://rvb.ru/pushkin/01text/04onegin/01onegin/0836-01.htm" target="_blank" rel="noreferrer">Русской виртуальной библиотеке <ArrowUpRight size={15} aria-hidden /></a>.
        {" "}Портреты — иллюстрации Листории.</p>
      <nav aria-label="Ещё о романе">
        <Link href={`/work/${work.id}`}>К роману</Link>
        <Link href={lessonHref(work.id)}>К уроку по первой главе</Link>
        <Link href={`/catalog/books/authors/${author.id}#history-${work.id}`}>История создания</Link>
        <Link href="/together/onegin">Обсудить первую главу</Link>
      </nav>
    </footer>
  </div>
}
