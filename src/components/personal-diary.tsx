"use client"
import Link from "next/link"
import { works } from "@/lib/works"
import { NotesList } from "./notes-list"

export function PersonalDiary() {
  return <section className="personal-page paper-surface">
    <p className="story-eyebrow">Остаётся со мной</p>
    <h1>Мой дневник</h1>
    <p className="story-subtitle">Мысли, которые хочется сохранить. Записи хранятся в этом браузере.</p>
    <NotesList />
    <h2 className="diary-choose-title">О какой истории напишем?</h2>
    <div className="diary-work-links">{works.map(work =>
      <Link href={`/work/${work.id}?tab=${work.id === "master-and-margarita" ? "records" : "diary"}`} key={work.id}>{work.title}</Link>
    )}</div>
  </section>
}
