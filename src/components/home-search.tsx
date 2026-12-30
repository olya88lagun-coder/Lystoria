"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, Search } from "lucide-react"
import { catalogEntries } from "@/lib/catalog"
import { catalogQuery, filterCatalog, suggestCatalogQuery } from "@/lib/catalog-search"
import { mediaUrl } from "@/lib/media-url"
import { storyHref, kindName } from "@/lib/story-links"
import { useStore } from "@/lib/store"
import { getWork } from "@/lib/works"
import { trackStory } from "@/lib/story-events"

const entries = catalogEntries()

export function HomeSearch() {
  const [value, setValue] = useState("")
  const { ready, state } = useStore()
  const query = value.trim()
  const matches = /[\p{L}\p{N}]/u.test(query) ? filterCatalog(entries, { query }) : []
  const empty = Boolean(query && !matches.length)
  const soon = empty && filterCatalog(entries, { query, status: "soon" }).length > 0
  const correction = empty && !soon ? suggestCatalogQuery(entries, query) : undefined
  return <div className="home-search">
    <form action="/catalog" role="search" aria-label="Найти историю">
      <Search size={21} aria-hidden />
      <input id="story-search" type="search" name="q" maxLength={200}
        aria-label="Название, автор, герой или тема" placeholder="Название, автор, герой, тема"
        value={value} onChange={e => setValue(e.target.value)} />
      <button type="submit" aria-label="Искать в каталоге"><span>Найти</span><ArrowRight size={20} aria-hidden /></button>
    </form>
    <p role="status" className={empty ? "home-no-match" : "sr-only"}>
      {query && (matches.length ? `Найдено историй: ${matches.length}` :
        soon ? <Link href={"/catalog" + catalogQuery({ query })}>Посмотреть в планах каталога</Link> :
        correction ? <>Возможно, вы искали <Link href={"/catalog" + catalogQuery({ query: correction })}>«{correction}»</Link>?</> :
        "Совпадений нет. Попробуйте часть названия, имя героя или тему, например «Дружба».")}
    </p>
    {matches.length > 0 && <ul aria-label="Найденные истории">
      {matches.slice(0, 4).map(entry => {
        const work = entry.workId && getWork(entry.workId)
        if (!work) return null
        return <li key={work.id}>
          <Link href={storyHref(work, ready ? state.progress[work.id] : undefined)}
            onClick={() => trackStory("catalog_open")}>
            <img src={mediaUrl(work.coverSrc)} width={40} height={55} alt="" />
            <span><strong>{work.title}</strong><small>{[kindName[work.kind], work.author, work.year].filter(Boolean).join(" · ")}</small></span>
            <ArrowRight size={18} aria-hidden />
          </Link>
        </li>
      })}
      {matches.length > 4 && <li><Link href={`/catalog?q=${encodeURIComponent(query)}`}>Все результаты ({matches.length}) <ArrowRight size={18} aria-hidden /></Link></li>}
    </ul>}
  </div>
}
