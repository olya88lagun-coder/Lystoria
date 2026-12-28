"use client"

import { ArrowRight, ArrowUpRight, BookOpen, Images, MapPin, UsersRound } from "lucide-react"
import { moonChapterLabel } from "@/lib/master-book-chapters"
import { mediaUrl } from "@/lib/media-url"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { openReadingView as open } from "./reading-screens"
import { MoonAsk } from "./master-book-ask"

const ponds = "/places/master-and-margarita/header.webp"

export function MoonWorld({ data }: { data: WorldClientPayload }) {
  const { characters, places } = data.unlocked
  const { education } = data
  const pages = data.masterFocus ?? []
  const focus = pages.at(-1)
  if (!focus) return <div className="moon-start">
    <img src={mediaUrl(ponds)} alt="Патриаршие пруды в сумерках" />
    <h2>Мир книги</h2>
    <p>До какой главы вы дочитали? Покажу героев, места и сцены только из прочитанного.</p>
    <div className="moon-inline">
      <button className="moon-action" onClick={() => open("path")}>Выбрать главу <ArrowRight size={17} /></button>
      <button className="moon-link" onClick={() => open("history")}>История создания</button>
    </div>
  </div>

  const lead = characters.find(c => c.id === focus.people[0]) ?? characters.at(-1)
  const place = places.find(p => p.id === focus.place) ?? places.at(-1)
  // Some chapter plates are the lead's portrait. Keep the three entrances distinct.
  const scene = (focus.image?.src !== lead?.portrait?.imageSrc && focus.image?.src) || place?.imageSrc
  const map = place?.imageSrc === scene ? ponds : place?.imageSrc
  const doors = [
    { id: "cast", label: "Герои", detail: "Портреты и связи", icon: UsersRound, src: lead?.portrait?.imageSrc },
    { id: "atlas", label: "Карта", detail: places.some(p => p.layer === "pilate") ? "Москва и Ершалаим" : "Москва", icon: MapPin,
      src: map },
    { id: "scenes", label: "Сцены", detail: "По главам", icon: BookOpen,
      src: scene },
  ]
  const reading = [
    { id: "confusion", label: "Разбор главы" },
    { id: "form", label: "Ход романа" },
    { id: "parallels", label: "Два разговора", show: !!education?.study?.parallels.some(p => !p.a.locked && !p.b.locked) },
    { id: "voices", label: "Спор голосов", show: !!education?.study?.debates.length },
    { id: "practice", label: "Попробовать самому", show: !!education?.activities.length },
    { id: "quiz", label: "Вспомнить роман", show: !!data.world?.understandingCheck },
  ]
  const reference = [
    { id: "words", label: "Словарь", show: !!education?.glossary.length },
    { id: "context", label: "Время Булгакова", show: !!education?.eraGuide.length },
    { id: "history", label: "История создания" },
    { id: "gallery", label: "Картинная галерея" },
  ]
  return <div className="moon-world">
    <header>
      <div><p className="moon-kicker">Мастер и Маргарита</p><h2>Мир книги</h2></div>
      <button className="moon-link" onClick={() => open("path")}>
        {moonChapterLabel(focus.chapter)} <ArrowUpRight size={16} />
      </button>
    </header>
    <div className="moon-doors" role="group" aria-label="Исследовать роман">
      {doors.map(({ id, label, detail, icon: Icon, src }) =>
        <button key={id} onClick={() => open(id)}>
          <img src={mediaUrl(src ?? ponds)} alt="" loading="lazy" />
          <Icon size={21} aria-hidden="true" />
          <span>{label}<small>{detail}</small></span>
          <ArrowUpRight size={21} aria-hidden="true" />
        </button>)}
    </div>
    <aside className="moon-invitation">
      <img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} alt="" width={74} height={74} />
      <div><p className="moon-kicker">У вашей закладки</p><h3>{focus.title}</h3></div>
      <MoonAsk recap className="moon-link">Напомни, что было</MoonAsk>
      <MoonAsk className="moon-action">Спросить лиса <ArrowRight size={16} /></MoonAsk>
    </aside>
    <div className="moon-index">
      {[reading, reference].map((items, index) => <section key={index}>
        <h3>{index === 0 ? "Разбираем роман" : "Справочник"}</h3>
        {items.filter(item => item.show !== false).map(({ id, label }) =>
          <button key={id} onClick={() => open(id)}>
            {id === "gallery" && <Images size={17} />}{label}<ArrowUpRight size={16} />
          </button>)}
      </section>)}
    </div>
  </div>
}
