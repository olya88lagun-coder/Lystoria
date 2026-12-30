"use client"

import { ArrowDown, ArrowUpRight, Axe, BookOpen, Route } from "lucide-react"
import { mediaUrl } from "@/lib/media-url"
import { soulsChapters, soulsChapterUrl } from "@/lib/souls-chapters"
import { estateVisits, findSoulsPeople, soulsLinks, soulsPeople, type SoulsPerson } from "@/lib/souls-characters"
import { CharacterCard, CharacterDirectory, type CardProps } from "./character-directory"

function Chapter({ index, label }: { index: number; label: string }) {
  return <a href={soulsChapterUrl(index)} target="_blank" rel="noreferrer"
    aria-label={`${label}. Глава ${index}. Читать в новой вкладке`}>
    {label} <span>Гл. {index} <ArrowUpRight size={14} aria-hidden /></span>
  </a>
}

const symbols = { axe: Axe, road: Route, book: BookOpen }

export function SoulsCard({ person, chapter, follow }: CardProps<SoulsPerson>) {
  const { id, name, first, label, passages, symbol, laterName } = person
  const Icon = symbol && symbols[symbol]
  const showName = laterName && (!chapter || chapter >= laterName[0])
  const entry = showName ? { ...person, names: laterName[1] + " · " + person.names } : person
  return <CharacterCard person={entry} follow={follow} ties={soulsLinks(id, chapter)}
    art={Icon
      ? <span className="souls-emblem" aria-hidden><Icon size={26} strokeWidth={1.4} /></span>
      : <img src={mediaUrl(`/portraits/dead-souls/${id}.webp`)} alt={`Портрет · ${name}`}
          width={120} height={150} loading="lazy" />}>
    <Chapter index={first} label={label} />
    {passages.filter(([since]) => chapter >= since).map(([since, title, note]) =>
      <div key={since} className="souls-passage">
        <Chapter index={since} label={title} />
        <p className="cp-detail">{note}</p>
      </div>)}
  </CharacterCard>
}

export function EstateRoute({ chapter, follow }: Pick<CardProps<SoulsPerson>, "chapter" | "follow">) {
  const stops = estateVisits.filter(visit => !chapter || visit.chapter <= chapter)
  if (!stops.length) return null
  return <details className="estate-route">
    <summary><Route size={21} aria-hidden />
      {chapter ? "Как прошли визиты Чичикова" : "Пять усадеб по порядку"}
    </summary>
    <p>{chapter ? "Что предложил каждый хозяин? Выберите фамилию, чтобы перейти к карточке."
      : "Выберите прочитанную главу, чтобы узнать, чем закончился каждый визит."}</p>
    <ol>{stops.map(({ id, chapter: index, clue, answer }) => {
      const host = soulsPeople.find(p => p.id === id)!
      return <li key={id}>
        <button type="button" onClick={() => follow(id)} aria-label={`К карточке «${host.name}»`}>
          <span>Глава {index}</span>
          {host.name.split(" ").at(-1)} <ArrowDown size={15} aria-hidden />
        </button>
        <p>{chapter ? answer : clue}</p>
      </li>
    })}</ol>
  </details>
}

export function SoulsCharacters() {
  return <CharacterDirectory workId="dead-souls" count={soulsPeople.length}
    placeholder="Например, Ноздрёв или кучер" find={findSoulsPeople} Card={SoulsCard} Guide={EstateRoute}
    options={soulsChapters.map(ch =>
      <option key={ch.index} value={ch.index}>{ch.label} · {ch.roman}</option>)} />
}
