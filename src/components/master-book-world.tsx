"use client"

import { ArrowRight } from "lucide-react"
import { moonChapterLabel, moonSceneId } from "@/lib/master-book-chapters"
import { mediaUrl } from "@/lib/media-url"
import { BookWorld } from "./book-world"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { openReadingView as open } from "./reading-screens"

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
  return <BookWorld title="Мастер и Маргарита" chapter={moonChapterLabel(focus.chapter)}
    target={{ kind: "scene", id: moonSceneId(focus.chapter) }}
    sceneTitle={focus.title} portrait={lead?.portrait?.imageSrc} map={map} scene={scene} fallback={ponds}
    mapLabel={places.some(p => p.layer === "pilate") ? "Москва и Ершалаим" : "Москва"}
    reading={reading} reference={reference} />
}
