import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowUpRight, BookOpen, Users } from "lucide-react"
import { charactersHref, lessonHref } from "@/lib/story-links"
import "./school-cover-links.css"

// Keep the five examples here so the covers don't load the full directories.
const firstMeeting: Record<string, [string, string]> = {
  "eugene-onegin": ["narrator", "Рассказчик — приятель Онегина."],
  "dead-souls": ["manilov", "Манилов приглашает Чичикова в гости."],
  "crime-and-punishment": ["alyona", "Раскольников закладывает часы у Алёны Ивановны."],
  "anna-karenina": ["dolly", "Стива и Долли Облонские — супруги."],
  "master-and-margarita": ["berlioz", "Берлиоз заказал Ивану Бездомному поэму."],
}

type Props = { workId: string; chapter: number; ready: boolean; children: ReactNode }

export function SchoolCoverLinks({ workId, chapter, ready, children }: Props) {
  const people = charactersHref(workId)
  const example = firstMeeting[workId]
  return <>
    {chapter > 0 && children}
    <nav className="school-cover-links" aria-label="К первой главе и героям">
      <Link href={lessonHref(workId)} aria-label="К первой главе — отрывки и задание">
        <BookOpen size={16} aria-hidden /> К первой главе
      </Link>
      {people && <Link href={people} aria-label="Кто есть кто — герои и связи">
        <Users size={16} aria-hidden /> Кто есть кто
      </Link>}
    </nav>
    {ready && !chapter && people && example && <Link className="school-cover-pair"
      href={people + "#portrait-" + example[0]}>
      {example[1]}&nbsp;<ArrowUpRight size={15} aria-hidden />
    </Link>}
    {!chapter && children}
  </>
}
