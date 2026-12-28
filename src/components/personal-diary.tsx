"use client"
import { useState } from "react"
import { useStore } from "@/lib/store"
import { personalShelf } from "@/lib/personal-shelf"
import { kindName } from "@/lib/story-links"
import Link from "next/link"
import { works } from "@/lib/works"
import { NotesList } from "./notes-list"

export function PersonalDiary() {
  const [query, search] = useState("")
  const [all, showAll] = useState(false)
  const { ready, state } = useStore()
  const shelf = ready ? personalShelf(state) : []
  const ordered = [...shelf, ...works.filter(work => !shelf.includes(work))]
  const normalize = (s: string) => s.trim().toLowerCase().replaceAll("ё", "е")
  const matches = ordered.filter(work => normalize([work.title, work.author, kindName[work.kind]].join(" ")).includes(normalize(query)))
  const visible = all || query.trim() ? matches : matches.slice(0, 4)
  return <section className="personal-page paper-surface">
    <p className="story-eyebrow">Остаётся со мной</p>
    <h1>Мой дневник</h1>
    <p className="story-subtitle">Мысли, которые хочется сохранить. Записи хранятся в этом браузере.</p>
    <NotesList />
    <h2 id="choose-story" className="diary-choose-title">О какой истории напишем?</h2>
    <input type="search" className="diary-find" aria-label="Найти историю для новой записи" placeholder="Название, автор или формат" value={query} onChange={event => search(event.target.value)} />
    <div className="diary-work-links">{visible.map(work =>
      <Link href={`/work/${work.id}?tab=${work.id === "master-and-margarita" ? "records" : "diary"}`} key={work.id}><small>{kindName[work.kind]}</small>{work.title}</Link>
    )}</div>
    {!matches.length && <p role="status">Такой истории пока нет. Попробуйте часть названия.</p>}
    {!query.trim() && matches.length > 4 && <button className="diary-toggle" type="button" aria-expanded={all} onClick={() => showAll(!all)}>{all ? "Свернуть" : `Все истории (${matches.length})`}</button>}
  </section>
}
