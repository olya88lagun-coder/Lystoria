"use client"

import { ArrowUpRight, BookOpen, Feather, Mail, Music, type LucideIcon } from "lucide-react"
import { mediaUrl } from "@/lib/media-url"
import {
  findOneginPeople, oneginChapterUrl, oneginChapters, oneginLinks, oneginPeople, type OneginPerson,
} from "@/lib/onegin-characters"
import { CharacterCard, CharacterDirectory, type CardProps } from "./character-directory"

function Stanza({ chapter, stanza, label }: { chapter: number; stanza: string; label: string }) {
  return <a href={oneginChapterUrl(chapter)} target="_blank" rel="noreferrer"
    aria-label={`${label}. Глава ${chapter}, ${stanza.includes("–") ? "строфы" : "строфа"} ${stanza}. Читать в новой вкладке`}>
    {label} <span>Гл. {chapter} · {stanza} <ArrowUpRight size={14} aria-hidden /></span>
  </a>
}

const emblems: Record<string, LucideIcon> = {
  narrator: Feather, uncle: Mail, triquet: Music, zaretsky: Mail, prince: Mail,
}

export function OneginCard({ person, chapter, follow }: CardProps<OneginPerson>) {
  const { id, name, first, label, stanza, passages, portrait } = person
  const Icon = emblems[id] ?? BookOpen
  const visible = passages.filter(([since]) => chapter >= since)
  return <CharacterCard person={person} follow={follow} ties={oneginLinks(id, chapter)}
    art={portrait
      ? <img src={mediaUrl(`/portraits/eugene-onegin/${id}.webp`)} alt={`Портрет · ${name}`}
          width={144} height={180} loading="lazy" />
      : <span className="onegin-seal" aria-hidden><Icon size={26} strokeWidth={1.35} /></span>}>
    <Stanza chapter={first} stanza={stanza} label={label} />
    {visible.map(([index, verse, title, note]) => <div key={verse} className="onegin-passage">
      <Stanza chapter={index} stanza={verse} label={title} />
      <p className="cp-detail">{note}</p>
    </div>)}
  </CharacterCard>
}

export function OneginCharacters() {
  return <CharacterDirectory workId="eugene-onegin" count={oneginPeople.length}
    placeholder="Например, Таня или Ленской" find={findOneginPeople} Card={OneginCard}
    options={oneginChapters.map((roman, i) =>
      <option key={roman} value={i + 1}>Глава {i + 1} · {roman}</option>)} />
}
