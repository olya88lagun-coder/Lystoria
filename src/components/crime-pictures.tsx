"use client"

import { useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { buildAtlasPins, getPlaceContext } from "@/lib/atlas"
import { buildCastGraph } from "@/lib/cast-graph"
import { mediaUrl } from "@/lib/media-url"
import type { Bookmark } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { MoonAsk } from "./master-book-ask"
import { CrimeSave } from "./crime-journal"
import { chapterLabel, chapterOf } from "./crime-path"
import { CastRelationGraph } from "./cast-relation-graph"
import { openReadingView as open } from "./reading-screens"
import { SchoolAtlasMap } from "./school-atlas-map"
import { ZoomableImage } from "./zoomable-image"

export function CrimePictures({ data, bookmark, tool, item }: {
  data: WorldClientPayload; bookmark: Bookmark; tool: "cast" | "gallery" | "atlas"; item?: string
}) {
  const [mapPlace, setMapPlace] = useState<string>()
  const [enlarged, setEnlarged] = useState(false)
  const location = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState<string | null>(null)
  const { unlocked, world, education, crimeFocus } = data
  const focus = crimeFocus?.at(-1)
  if (!world || !focus) return null
  const places = buildAtlasPins(world, bookmark).filter(p => p.unlocked)
    .sort((a, b) => chapterOf(a.unlockedAt) - chapterOf(b.unlockedAt))
  const portraits = unlocked.characters.map(c => ({
    kind: "character" as const, id: c.id, title: c.name, image: c.portrait?.imageSrc, chapter: chapterOf(c.unlockedAt),
  }))
  const art = places.map(p => ({
    kind: "place" as const, id: p.id, title: p.name, image: p.imageSrc, chapter: chapterOf(p.unlockedAt),
  }))
  if (tool === "gallery") {
    const scenes = education?.study?.scenes.map(s => ({
      kind: "scene" as const, id: s.id, title: s.title, image: s.imageSrc, chapter: s.chapter,
    })) ?? []
    const plates = (crimeFocus ?? []).flatMap(page => page.image ? [{
      kind: "plate" as const, id: String(page.chapter), title: page.title,
      image: page.image.src, chapter: page.chapter,
    }] : [])
    const unique = new Map([...plates, ...portraits, ...art, ...scenes].map(p => [p.image, p]))
    return <>
      <p className="crime-kicker">Лица, места и сцены</p><h2>Картинная галерея</h2>
      <div className="crime-cards">{[...unique.values()].sort((a, b) => b.chapter - a.chapter).map(p =>
        <figure key={p.image}>
          <ZoomableImage className="crime-plate" src={mediaUrl(p.image)!} alt={p.title} />
          <figcaption>
            <button className="crime-link" onClick={() => open(p.kind === "character" ? "cast" : p.kind === "place" ? "atlas" : "scenes", p.id)}>
              {p.title} <ArrowUpRight size={15} /></button>
            <CrimeSave kind={p.kind} id={p.id} chapter={p.chapter} />
          </figcaption>
        </figure>)}</div>
    </>
  }
  const cast = tool === "cast"
  const pictures = cast ? portraits : art
  const current = pictures.find(p => p.id === (mapPlace ?? item) || (cast && `psych:${p.id}` === item)) ??
    pictures.find(p => p.id === (cast ? focus.people[0] : focus.place)) ?? pictures.at(-1)
  if (!current) return null
  const { id, title, image } = current
  const person = cast && unlocked.characters.find(c => c.id === id)
  const context = !cast && getPlaceContext(world, id, bookmark)
  const events = context ? context.events : unlocked.timeline.filter(event => event.characterIds?.includes(id))
  const graph = cast && buildCastGraph(world, bookmark, 900)
  const featured = crimeFocus?.findLast(f => cast ? f.people.includes(id) : f.place === id)
  const detail = (
    <article className="crime-chapter" id={cast ? `cast-detail-${data.workId}` : "master-place-detail"}
      aria-label={`${cast ? "Герой" : "Место"}: ${title}`}>
      {image && <ZoomableImage className="crime-plate" imgClassName={cast ? "crime-portrait" : undefined}
        loading="eager" src={mediaUrl(image)!} alt={title} />}
      <div className="crime-copy">
        <p className="crime-kicker">{cast ? "Лица романа" : "Атлас Петербурга"}</p>
        <h2>{title}</h2><p>{person ? person.role : places.find(p => p.id === id)?.note}</p>
        {featured && <button className="crime-link" onClick={() => open("confusion", String(featured.chapter))}>
          {chapterLabel(featured.chapter)} · {featured.title} <ArrowUpRight size={16} />
        </button>}
        {cast && education?.psychPortraits.filter(p => p.characterId === id).map(p =>
          <details className="crime-fold" key={p.id} open={item === `psych:${id}`}><summary>{p.title}</summary>
            <p className="crime-kicker">Возможное прочтение</p>
            <p><strong>Чего хочет? </strong>{p.wants}</p>
            <p><strong>Чего боится? </strong>{p.fears}</p>
            <p><strong>Противоречие. </strong>{p.contradiction}</p>
            <p><strong>Выбор. </strong>{p.choice}</p>
          </details>)}
        <div className="crime-inline">
          <CrimeSave kind={current.kind} id={id} chapter={current.chapter} />
          <MoonAsk className="crime-link" target={{ kind: current.kind, id }}>Обсудить с лисом <ArrowUpRight size={16} /></MoonAsk>
        </div>
        {context && <div className="crime-inline">{context.characters.map(c =>
          <button className="crime-link" key={c.id} onClick={() => open("cast", c.id)}>{c.name}</button>)}</div>}
        {!!events.length && <details className="crime-fold"><summary>События романа</summary>
          {events.map(event => <button key={event.id} className="crime-link" onClick={() =>
            open("confusion", String(chapterOf(event.unlockedAt)))}>{event.label}<ArrowUpRight size={16} /></button>)}
        </details>}
      </div>
    </article>
  )
  if (!graph) {
    const direct = places.some(p => p.id === item)
    if (direct) return <>
      <button className="crime-link" onClick={() => open("atlas")}>К карте <ArrowUpRight size={16} /></button>
      {detail}
    </>
    function showPlace(placeId: string) {
      setMapPlace(placeId)
      requestAnimationFrame(() => {
        location.current?.focus({ preventScroll: true })
        location.current?.scrollIntoView({ block: "nearest" })
      })
    }
    return <div className="master-atlas moon-map" data-enlarged={enlarged}>
      <div className="moon-map-heading">
        <h2>Атлас Петербурга</h2>
        <button className="crime-link" aria-pressed={enlarged} onClick={() => setEnlarged(!enlarged)}>
          {enlarged ? "Показать целиком" : "Увеличить карту"} <ArrowUpRight size={16} />
        </button>
      </div>
      <p>{enlarged ? "Прокрутите карту в сторону или выберите место в списке." : "Выберите место на карте или в списке."}</p>
      <SchoolAtlasMap workId={data.workId} places={places} labels={world.layerLabels ?? {}}
        selectedId={id} onSelect={showPlace} onLayerSelect={setMapPlace}
        detail={<div className="moon-location" ref={location} tabIndex={-1} key={id}>{detail}</div>} />
    </div>
  }
  return <>
    <div className="crime-person-picker">
      <label>Герои · {portraits.length}
        <select aria-label="Выбрать героя" value={id} onChange={e => open("cast", e.target.value)}>
          {portraits.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      </label>
      <MoonAsk className="crime-action" target={{ kind: "character", id }}>Спросить лиса <ArrowUpRight size={16} /></MoonAsk>
    </div>
    {detail}
    <div className="crime-related">{portraits.map(p => <button key={p.id} aria-pressed={p.id === id}
      onClick={() => open("cast", p.id)}><img src={mediaUrl(p.image)} alt="" />{p.title}</button>)}</div>
    {!!education?.psychPortraits.length && <details className="crime-fold">
      <summary>Психологические портреты · {education.psychPortraits.length}</summary>
      {education.psychPortraits.map(p => <button key={p.id} className="crime-row"
        onClick={() => open("cast", `psych:${p.characterId}`)}>{p.title}<ArrowUpRight size={16} /></button>)}
    </details>}
    <details className="crime-fold"><summary>Связи героев</summary>
      {graph.edges.filter(e => e.to === id || e.from === id).map(e => {
        const other = portraits.find(p => p.id === (e.to === id ? e.from : e.to))
        return other && <button key={e.id} className="crime-row" onClick={() => open("cast", other.id)}>
          {other.title} · {e.relation}<ArrowUpRight size={16} /></button>
      })}
      <CastRelationGraph graph={graph} selectedId={id} selectedEdgeId={edge}
        onSelectNode={personId => open("cast", personId)} onSelectEdge={e => setEdge(e.id)} />
    </details>
  </>
}
