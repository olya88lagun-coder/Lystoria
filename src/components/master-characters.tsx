"use client"

import { ArrowDown, ArrowUpRight, BookOpen, Coins, Feather, Flower2, KeyRound, Lamp, Moon, Music, PawPrint, ScrollText, Shield, Ticket } from "lucide-react"
import { mediaUrl } from "@/lib/media-url"
import { moonChapters, moonChapterCount, moonChapterUrl } from "@/lib/master-book-chapters"
import { findMasterPeople, masterLinks, masterPeople, type MasterPerson } from "@/lib/master-characters"
import { CharacterCard, CharacterDirectory, type CardProps } from "./character-directory"

const motifs = {
  book: BookOpen, music: Music, paw: PawPrint, lamp: Lamp, flower: Flower2, key: KeyRound,
  pen: Feather, moon: Moon, ticket: Ticket, coin: Coins, shield: Shield, scroll: ScrollText,
}

function Passage({ index, label }: { index: number; label: string }) {
  const chapter = index === moonChapterCount ? "Эпилог" : "Глава " + index
  return <a href={moonChapterUrl(index)} target="_blank" rel="noreferrer"
    aria-label={`${label}. ${chapter}. Читать в новой вкладке`}>
    {label} <span>{chapter} <ArrowUpRight size={14} aria-hidden /></span>
  </a>
}

export function MasterCard({ person, chapter, follow }: CardProps<MasterPerson>) {
  const { id, name, first, label, portrait, motif, passages } = person
  const Icon = motifs[motif]
  return <CharacterCard person={person} follow={follow} ties={masterLinks(id, chapter)}
    art={portrait && (!chapter || chapter >= portrait[1])
      ? <img src={mediaUrl(`/portraits/master-and-margarita/${portrait[0]}.jpg`)}
          alt={`Портрет · ${name}`} width={120} height={150} loading="lazy" />
      : <span className="mm-symbol" aria-hidden><Icon size={26} strokeWidth={1.4} /></span>}>
    <Passage index={first} label={label} />
    {passages.filter(([since]) => chapter >= since).map(([since, title, note]) =>
      <div key={since} className="mm-passage">
        <Passage index={since} label={title} />
        <p className="cp-detail">{note}</p>
      </div>)}
  </CharacterCard>
}

const groups = [
  { label: "Москва", includes: (p: MasterPerson) => p.line === "moscow" },
  { label: "Ершалаим", includes: (p: MasterPerson) => p.line === "yershalaim" },
]

const voices = [
  { index: 2, id: "woland", title: "Рассказ на Патриарших", text: "Последние слова незнакомца в Москве подхватывает первая фраза главы о Пилате." },
  { index: 16, id: "ivan", title: "Сон Ивана", text: "В клинике Иван засыпает. Во сне он видит дорогу на Лысую Гору и казнь Иешуа." },
  { index: 25, id: "margarita", title: "Рукопись", text: "В конце главы 24 Маргарита начинает читать. Следующая глава открывается той же фразой о тьме над Ершалаимом." },
  { index: 32, id: "master", title: "Голос автора романа", text: "Перед мастером его собственный герой. Последние слова для Пилата мастер произносит вслух." },
]

export function PilateStory({ chapter, follow }: Pick<CardProps<MasterPerson>, "chapter" | "follow">) {
  if (chapter === 1) return null
  const people = findMasterPeople("", chapter)
  return <details className="mm-voices">
    <summary><BookOpen size={20} aria-hidden />Кто рассказывает о Пилате?</summary>
    <p>В конце первой главы прислушайтесь к словам незнакомца, а затем прочтите начало второй.
      {!chapter && " Выберите прочитанную главу, чтобы проследить, как история переходит от одного героя к другому."}</p>
    {chapter > 0 && <ol>{voices.filter(v => v.index <= chapter).map(v => <li key={v.index}>
      <Passage index={v.index} label={v.title} />
      <p>{v.text}</p>
      <button type="button" onClick={() => follow(v.id)}>
        {people.find(p => p.id === v.id)?.name}<ArrowDown size={15} aria-hidden />
      </button>
    </li>)}</ol>}
  </details>
}

export function MasterCharacters() {
  return <CharacterDirectory workId="master-and-margarita" count={masterPeople.length}
    placeholder="Например, Иван или поэт" find={findMasterPeople}
    Card={MasterCard} Guide={PilateStory} groups={groups}
    options={moonChapters.map(ch => <option key={ch.index} value={ch.index}>{ch.label}</option>)} />
}
