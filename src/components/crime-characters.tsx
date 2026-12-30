"use client"

import { ArrowUpRight } from "lucide-react"
import { crimeChapters, crimeChapterLabel, crimeChapterUrl, crimeParts } from "@/lib/crime-chapters"
import { crimePortraits, findPortraits, tiesFor } from "@/lib/crime-characters"
import { mediaUrl } from "@/lib/media-url"
import { CharacterCard, CharacterDirectory, type CardProps } from "./character-directory"

function Chapter({ index, label }: { index: number; label: string }) {
  const { part, chapter } = crimeChapters[index - 1]
  return <a href={crimeChapterUrl(index)} target="_blank" rel="noreferrer"
    aria-label={`${label}. ${crimeChapterLabel(index)}. Читать в новой вкладке`}>
    {label} <span>Ч. {part}, гл. {chapter} <ArrowUpRight size={14} aria-hidden /></span>
  </a>
}

type Person = typeof crimePortraits[number]

export function PortraitCard({ person, chapter, follow }: CardProps<Person>) {
  const { id, name, first, firstLabel, encounter, note } = person
  return <CharacterCard person={person} follow={follow} ties={tiesFor(id, chapter)}
    detail={note && chapter >= note[0] && note[1]}
    art={<img src={mediaUrl(`/portraits/crime-and-punishment/${id}.webp`)} alt={`Портрет · ${name}`}
      width={120} height={150} loading="lazy" />}>
    <Chapter index={first} label={firstLabel} />
    {encounter && (!chapter || chapter >= encounter[0]) &&
      <Chapter index={encounter[0]} label={encounter[1]} />}
  </CharacterCard>
}

export function CrimeCharacters() {
  return <CharacterDirectory workId="crime-and-punishment" count={crimePortraits.length}
    placeholder="Например, Родя или Сонечка" find={findPortraits} Card={PortraitCard}
    options={crimeParts.map(part => <optgroup key={part.start} label={part.label}>
      {crimeChapters.slice(part.start - 1, part.end).map(ch =>
        <option key={ch.index} value={ch.index}>{ch.label}</option>)}
    </optgroup>)} />
}
