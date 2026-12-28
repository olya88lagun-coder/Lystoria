"use client"

import { useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { buildAtlasPins, getPlaceContext } from "@/lib/atlas"
import { buildCastGraph, unlockedRelations } from "@/lib/cast-graph"
import { mediaUrl } from "@/lib/media-url"
import type { Bookmark } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { MoonAsk } from "./master-book-ask"
import { MoonSave } from "./master-book-journal"
import { chapterLabel, chapterOf } from "./master-book-path"
import { CastRelationGraph } from "./cast-relation-graph"
import { openReadingView as open } from "./reading-screens"
import { SchoolAtlasMap } from "./school-atlas-map"
import { ZoomableImage } from "./zoomable-image"

export function MoonPictures({ data, bookmark, tool, item }: {
  data: WorldClientPayload; bookmark: Bookmark; tool: "cast" | "gallery" | "atlas"; item?: string
}) {
  const [edge, setEdge] = useState<string | null>(null)
  const [selectedPlace, setSelectedPlace] = useState(item)
  const [zoomed, setZoomed] = useState(false)
  const detail = useRef<HTMLElement>(null)
  const map = useRef<HTMLDivElement>(null)
  const { unlocked, world, education, masterFocus } = data
  const focus = masterFocus?.at(-1)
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
    const plates = (masterFocus ?? []).flatMap(page => page.image ? [{
      kind: "plate" as const, id: String(page.chapter), title: page.title,
      image: page.image.src, chapter: page.chapter,
    }] : [])
    const unique = new Map([...plates, ...portraits, ...art, ...scenes].map(p => [p.image, p]))
    return <>
      <p className="moon-kicker">Лица, места и сцены</p><h2>Картинная галерея</h2>
      <div className="moon-cards">{[...unique.values()].sort((a, b) => b.chapter - a.chapter).map(p =>
        <figure key={p.image}>
          <ZoomableImage className="moon-plate" src={mediaUrl(p.image)!} alt={p.title} />
          <figcaption>
            <button className="moon-link" onClick={() => open(p.kind === "character" ? "cast" : p.kind === "place" ? "atlas" : p.kind === "plate" ? "confusion" : "scenes", p.id)}>
              {p.title} <ArrowUpRight size={15} /></button>
            <MoonSave kind={p.kind} id={p.id} chapter={p.chapter} />
          </figcaption>
        </figure>)}</div>
    </>
  }
  const cast = tool === "cast"
  const pictures = cast ? portraits : art
  const current = pictures.find(p => cast ? p.id === item || `psych:${p.id}` === item : p.id === selectedPlace) ??
    pictures.find(p => p.id === (cast ? focus.people[0] : focus.place)) ?? pictures.at(-1)
  if (!current) return null
  const { id, title, image } = current
  const person = cast && unlocked.characters.find(c => c.id === id)
  const context = !cast && getPlaceContext(world, id, bookmark)
  const events = context ? context.events : unlocked.timeline.filter(event => event.characterIds?.includes(id))
  const graph = cast && buildCastGraph(world, bookmark, 900)
  const featured = masterFocus?.findLast(f => cast ? f.people.includes(id) : f.place === id)
  const relations = cast ? unlockedRelations(world.relations, world.characters, bookmark)
    .filter(r => r.from === id || r.to === id)
    .sort((a, b) => chapterOf(a.unlockedAt) - chapterOf(b.unlockedAt)) : []
  const profile = <article ref={detail} tabIndex={-1} className={cast ? "moon-chapter moon-profile" : "moon-location"} id={cast ? `cast-detail-${data.workId}` : "master-place-detail"}
      aria-label={`${cast ? "Герой" : "Место"}: ${title}`}>
      {image && <ZoomableImage className="moon-plate" imgClassName={cast ? "moon-portrait" : undefined}
        loading="eager" src={mediaUrl(image)!} alt={title} />}
      <div className="moon-copy">
        <p className="moon-kicker">{cast ? "Лица романа" : "Впервые на карте"} · {chapterLabel(current.chapter)}</p>
        <h2>{title}</h2><p>{person ? person.role : places.find(p => p.id === id)?.note}</p>
        {featured && <button className="moon-link" onClick={() => open("confusion", String(featured.chapter))}>
          {chapterLabel(featured.chapter)} · {featured.title} <ArrowUpRight size={16} />
        </button>}
        {!!relations.length && <div className="moon-bonds">
          <h3>Связи по главам</h3>
          {relations.map(r => {
            const other = portraits.find(p => p.id === (r.from === id ? r.to : r.from))
            return other && <button key={`${other.id}:${r.relation}`} onClick={() => open("cast", other.id)}>
              <img loading="lazy" src={mediaUrl(other.image)} alt="" />
              <span><strong>{other.title}</strong> · {r.relation}<small>{chapterLabel(chapterOf(r.unlockedAt))}</small></span>
              <ArrowUpRight size={17} />
            </button>
          })}
        </div>}
        {cast && education?.psychPortraits.filter(p => p.characterId === id).map(p =>
          <details className="moon-fold" key={p.id} open={item === `psych:${id}`}><summary>{p.title}</summary>
            <p className="moon-kicker">Возможное прочтение</p>
            <p><strong>Чего хочет? </strong>{p.wants}</p>
            <p><strong>Чего боится? </strong>{p.fears}</p>
            <p><strong>Противоречие. </strong>{p.contradiction}</p>
            <p><strong>Выбор. </strong>{p.choice}</p>
          </details>)}
        <div className="moon-inline">
          <MoonSave kind={current.kind} id={id} chapter={current.chapter} />
          <MoonAsk className="moon-link" target={{ kind: current.kind, id }}>Обсудить с лисом <ArrowUpRight size={16} /></MoonAsk>
        </div>
        {context && !!context.characters.length && <div className="moon-related">{context.characters.map(c =>
          <button key={c.id} onClick={() => open("cast", c.id)}>
            <img src={mediaUrl(c.portrait?.imageSrc)} alt="" />{c.name}
          </button>)}</div>}
        {!!events.length && <details className="moon-fold" key={id} open={!cast}><summary>События романа</summary>
          {events.map(event => <button key={event.id} className="moon-link" onClick={() =>
            open("confusion", String(chapterOf(event.unlockedAt)))}>{chapterLabel(chapterOf(event.unlockedAt))} · {event.label}<ArrowUpRight size={16} /></button>)}
        </details>}
      </div>
    </article>
  if (!graph) {
    function centerPin() {
      const panel = map.current?.querySelector(".school-map-scroll")
      const pin = panel?.querySelector('.school-map-pin[aria-pressed="true"]')
      if (!panel || !pin) return
      const offset = pin.getBoundingClientRect().left - panel.getBoundingClientRect().left
      panel.scrollLeft += offset + pin.clientWidth / 2 - panel.clientWidth / 2
    }
    function choose(placeId: string) {
      setSelectedPlace(placeId)
      requestAnimationFrame(() => {
        centerPin()
        const section = detail.current
        if (!section) return
        section.focus({ preventScroll: true })
        const { top } = section.getBoundingClientRect()
        if (top > window.innerHeight / 2 || top < 130) section.scrollIntoView({ block: "start" })
      })
    }
    return <div className="master-atlas moon-map" ref={map} data-enlarged={zoomed}>
      <div className="moon-map-heading">
        <h2>{places.some(p => p.layer === "pilate") ? "Москва и Ершалаим" : "Москва в романе"}</h2>
        <button className="moon-link" aria-pressed={zoomed} onClick={() => {
          setZoomed(!zoomed)
          requestAnimationFrame(centerPin)
        }}>{zoomed ? "Вся карта" : "Увеличить карту"}</button>
      </div>
      <p>{zoomed ? "Сдвигайте карту в стороны или выберите место в списке." : "Выберите номер на карте, чтобы увидеть место, героев и события."}</p>
      <SchoolAtlasMap workId={data.workId} places={places} labels={world.layerLabels ?? {}}
        selectedId={id} onSelect={choose} detail={profile} />
    </div>
  }
  return <>
      <label className="moon-cast-picker">Герои
        <select value={id} onChange={e => open("cast", e.target.value)}>
          {portraits.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      </label>
      {profile}
      <div className="moon-related">{portraits.map(p => <button key={p.id} aria-pressed={p.id === id}
        onClick={() => open("cast", p.id)}><img src={mediaUrl(p.image)} alt="" />{p.title}</button>)}</div>
      {!!education?.psychPortraits.length && <details className="moon-fold">
        <summary>Психологические портреты · {education.psychPortraits.length}</summary>
        {education.psychPortraits.map(p => <button key={p.id} className="moon-row"
          onClick={() => open("cast", `psych:${p.characterId}`)}>{p.title}<ArrowUpRight size={16} /></button>)}
      </details>}
      <details className="moon-fold"><summary>Схема связей всех героев</summary>
        <CastRelationGraph graph={graph} selectedId={id} selectedEdgeId={edge}
          onSelectNode={personId => open("cast", personId)} onSelectEdge={e => setEdge(e.id)} />
      </details>
  </>
}
