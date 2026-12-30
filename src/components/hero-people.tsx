"use client"

import { useRef, useState } from "react"
import { heroChapters } from "@/lib/hero-chapters"
import type { Character, Relation } from "@/lib/types"
import { mediaUrl } from "@/lib/media-url"
import { ZoomableImage } from "./zoomable-image"
import s from "./war-edition.module.css"
import h from "./hero-edition.module.css"

export const match = (title: string, query: string) => {
  const clean = (v: string) => v.toLowerCase().replaceAll("ё","е").trim()
  return clean(title).includes(clean(query))
}

export function ChapterSelect({ index, directory = false }: {index: number; directory?: boolean}) {
  return <label>{directory ? "Справочник по прочитанному" : "Последняя прочитанная остановка"}
    <select name="chapter" defaultValue={index}>
      {!directory && <option value={0}>До предисловия</option>}
      {heroChapters.map(item => <option key={item.index} value={item.index}>{item.index}. {item.label}</option>)}
    </select>
  </label>
}

export function HeroPeople({ people, links, initial, onDiscuss }: {
  people: Character[]
  links: Relation[]
  initial?: string
  onDiscuss?: (c: Character) => void
}) {
  const [query, setQuery] = useState("")
  const [chosen, choose] = useState(initial)
  const anchor = useRef<HTMLDivElement>(null)
  const visible = people.filter(c => match(c.name, query))
  const current = visible.find(c => c.id === chosen) ?? visible[0]
  const edges = links.filter(r => r.from === current?.id || r.to === current?.id)
  function select(id: string) {
    setQuery("")
    choose(id)
    requestAnimationFrame(() => anchor.current?.scrollIntoView({block:"start"}))
  }

  if (!people.length) return <p>Первые герои появятся после «Бэлы».</p>
  return <>
    <div className={s.line}>
      <label className={h.search}>Найти героя
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Имя или фамилия" />
      </label>
      <span>{visible.length} из {people.length} · по выбранной закладке</span>
    </div>
    <div ref={anchor} className={h.anchor}>
      {current ? <section className={h.bio}>
        <ZoomableImage className={s.zoom} src={mediaUrl(current.portrait!.imageSrc)!} alt={current.name} caption={current.portrait!.description}/>
        <div><h2>{current.name}</h2><p>{current.role}</p>
          <details><summary>Детали портрета</summary><p>{current.portrait?.description}</p></details>
          {edges.map(r => {
            const other = people.find(c => c.id === (r.from === current.id ? r.to : r.from))
            return other && <div className={h.tie} key={other.id}>
              <button type="button" onClick={() => select(other.id)}>{other.name} ↗</button><span>{r.relation}</span>
            </div>
          })}
          {onDiscuss && <button onClick={() => onDiscuss(current)}>Обсудить героя с Лисом</button>}
        </div>
      </section> : <p>С таким именем никого нет до выбранной закладки. <button onClick={() => setQuery("")}>Сбросить поиск</button></p>}
    </div>
    <div className={s.grid + " " + h.portraits}>
      {visible.map(c => <button key={c.id} aria-pressed={c.id === current?.id} onClick={() => select(c.id)}>
        <img src={mediaUrl(c.portrait!.imageSrc)} alt="" loading="lazy"/><span>{c.name}</span>
      </button>)}
    </div>
  </>
}
