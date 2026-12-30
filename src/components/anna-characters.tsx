"use client"

import { ArrowDown, ArrowUpRight, BookOpen, House, Mail, Network, TrainFront } from "lucide-react"
import { annaChapters, annaChapterNumber, annaChapterUrl, annaParts } from "@/lib/anna-chapters"
import { annaLinks, annaPeople, familiesAt, findAnnaPeople, type AnnaPerson } from "@/lib/anna-characters"
import { mediaUrl } from "@/lib/media-url"
import { CharacterCard, CharacterDirectory, type CardProps } from "./character-directory"

function Chapter({ index, label }: { index: number; label: string }) {
  const part = annaParts.find(range => index <= range.end)!
  return <a href={annaChapterUrl(index)} target="_blank" rel="noreferrer"
    aria-label={`${label}. ${annaChapters[index - 1].label}. Читать в новой вкладке`}>
    {label}
    <span>{part.label.replace("Часть ", "")} · {annaChapterNumber(index)} <ArrowUpRight size={14} aria-hidden /></span>
  </a>
}

const symbols = { letter: Mail, train: TrainFront, book: BookOpen, home: House }

export function AnnaCard({ person, chapter, follow }: CardProps<AnnaPerson>) {
  const { id, name, first, label, symbol, passages } = person
  const Icon = symbol && symbols[symbol]
  return <CharacterCard person={person} follow={follow} ties={annaLinks(id, chapter)}
    art={Icon ? <span className="ak-emblem" aria-hidden><Icon size={28} strokeWidth={1.4} /></span>
      : <img src={mediaUrl(`/portraits/anna-karenina/${id}.webp`)}
          alt={`Портрет · ${name}`} width={120} height={150} loading="lazy" />}>
    <Chapter index={first} label={label} />
    {passages.filter(([since]) => chapter >= since).map(([since, title, note]) =>
      <div className="ak-passage" key={since}>
        <Chapter index={since} label={title} />
        <p className="cp-detail">{note}</p>
      </div>)}
  </CharacterCard>
}

export function AnnaFamilies({ chapter, follow }: Pick<CardProps<AnnaPerson>, "chapter" | "follow">) {
  const groups = familiesAt(chapter)
  if (!groups.length) return null
  return <details className="ak-families">
    <summary><Network size={20} aria-hidden />Кто кому приходится</summary>
    <ul>{groups.map(({ title, text, ids, since }) =>
      <li key={since}>
        <h2>{title}</h2>
        <p>{text}</p>
        <div>{ids.map(id => {
          const person = annaPeople.find(entry => entry.id === id)!
          return <button key={id} type="button" onClick={() => follow(id)}>
            {person.name} <ArrowDown size={14} aria-hidden />
          </button>
        })}</div>
        <a href={annaChapterUrl(since)} target="_blank" rel="noreferrer">
          {annaChapters[since - 1].label} <ArrowUpRight size={14} aria-hidden />
          <span className="sr-only">Открыть текст в новой вкладке</span>
        </a>
      </li>)}</ul>
  </details>
}

function AnnaChapterPicker({ chapter, onChange }: { chapter: number; onChange: (index: number) => void }) {
  const part = annaParts.find(range => chapter >= range.start && chapter <= range.end)
  return <div className="ak-position">
    <label>Прочитано до
      <select value={part?.start ?? 0} onChange={event => onChange(Number(event.target.value))}>
        <option value={0}>Все герои без развязки</option>
        {annaParts.map(item => <option key={item.start} value={item.start}>{item.label}</option>)}
      </select>
    </label>
    {part && <label>Глава
      <select value={chapter} onChange={event => onChange(Number(event.target.value))}>
        {annaChapters.slice(part.start - 1, part.end).map(item =>
          <option key={item.index} value={item.index}>{annaChapterNumber(item.index)}</option>)}
      </select>
    </label>}
  </div>
}

export function AnnaCharacters() {
  return <CharacterDirectory workId="anna-karenina" count={annaPeople.length} placeholder="Например, Кити или Лёвин"
    find={findAnnaPeople} Card={AnnaCard} Guide={AnnaFamilies} ChapterPicker={AnnaChapterPicker} />
}
