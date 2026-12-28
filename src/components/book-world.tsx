"use client"

import { ArrowRight, ArrowUpRight, BookOpen, Images, MapPin, UsersRound } from "lucide-react"
import type { DiscussionTarget } from "@/lib/discussion-target"
import { mediaUrl } from "@/lib/media-url"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import { openReadingView as open } from "./reading-screens"
import { MoonAsk } from "./master-book-ask"

type Entry = { id: string; label: string; show?: boolean; href?: string }

export function BookWorld({ title, chapter, sceneTitle, sceneDetail = "По главам", target, portrait, map, mapLabel, scene, fallback, reading, reference }: {
  title: string; chapter: string; sceneTitle: string; sceneDetail?: string; target?: DiscussionTarget
  portrait?: string; map?: string; mapLabel: string; scene?: string; fallback: string
  reading: Entry[]; reference: Entry[]
}) {
  const doors = [
    { id: "cast", label: "Герои", detail: "Портреты и связи", icon: UsersRound, src: portrait },
    { id: "atlas", label: "Карта", detail: mapLabel, icon: MapPin, src: map },
    { id: "scenes", label: "Сцены", detail: sceneDetail, icon: BookOpen, src: scene },
  ]
  return <div className="moon-world">
    <header>
      <div><p className="moon-kicker">{title}</p><h2>Мир книги</h2></div>
      <button className="moon-link" onClick={() => open("path")}>
        {chapter} <ArrowUpRight size={16} />
      </button>
    </header>
    <div className="moon-doors" role="group" aria-label="Исследовать роман">
      {doors.map(({ id, label, detail, icon: Icon, src }) =>
        <button key={id} onClick={() => open(id)}>
          <img src={mediaUrl(src ?? fallback)} alt="" loading="lazy" />
          <Icon size={21} aria-hidden="true" />
          <span>{label}<small>{detail}</small></span>
          <ArrowUpRight size={21} aria-hidden="true" />
        </button>)}
    </div>
    <aside className="moon-invitation">
      <img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} alt="" width={74} height={74} />
      <div><p className="moon-kicker">У вашей закладки</p><h3>{sceneTitle}</h3></div>
      <MoonAsk recap className="moon-link">Напомни, что было</MoonAsk>
      <MoonAsk target={target} className="moon-action">Спросить лиса <ArrowRight size={16} /></MoonAsk>
    </aside>
    <div className="moon-index">
      {[reading, reference].map((items, index) => <section key={index}>
        <h3>{index === 0 ? "Разбираем роман" : "Справочник"}</h3>
        {items.filter(item => item.show !== false).map(({ id, label, href }) => href ?
          <a key={id} href={href} rel="noreferrer" target="_blank">{label}<ArrowUpRight size={16} /></a> :
          <button key={id} onClick={() => open(id)}>
            {id === "gallery" && <Images size={17} />}{label}<ArrowUpRight size={16} />
          </button>)}
      </section>)}
    </div>
  </div>
}
