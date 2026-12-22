"use client"

import { useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { buildAtlasPins, getPlaceContext } from "@/lib/atlas"
import { buildCastGraph } from "@/lib/cast-graph"
import { mediaUrl } from "@/lib/media-url"
import type { Bookmark } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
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
  const current = pictures.find(p => p.id === item || (cast && `psych:${p.id}` === item)) ??
    pictures.find(p => p.id === (cast ? focus.people[0] : focus.place)) ?? pictures.at(-1)
  if (!current) return null
  const { id, title, image } = current
  const person = cast && unlocked.characters.find(c => c.id === id)
  const context = !cast && getPlaceContext(world, id, bookmark)
  const events = context ? context.events : unlocked.timeline.filter(event => event.characterIds?.includes(id))
  const graph = cast && buildCastGraph(world, bookmark, 900)
  const featured = masterFocus?.findLast(f => cast ? f.people.includes(id) : f.place === id)
  return <>
    <article className="moon-chapter" id={cast ? `cast-detail-${data.workId}` : "master-place-detail"}
      aria-label={`${cast ? "Герой" : "Место"}: ${title}`}>
      {image && <ZoomableImage className="moon-plate" imgClassName={cast ? "moon-portrait" : undefined}
        loading="eager" src={mediaUrl(image)!} alt={title} />}
      <div className="moon-copy">
        <p className="moon-kicker">{cast ? "Лица романа" : places.some(place => place.id === "herod-palace") ? "Атлас Москвы и Ершалаима" : "Атлас Москвы"}</p>
        <h2>{title}</h2><p>{person ? person.role : places.find(p => p.id === id)?.note}</p>
        {featured && <button className="moon-link" onClick={() => open("confusion", String(featured.chapter))}>
          {chapterLabel(featured.chapter)} · {featured.title} <ArrowUpRight size={16} />
        </button>}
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
          <button className="moon-link" onClick={() => open("companion", `${current.kind}:${id}`)}>Обсудить с лисом <ArrowUpRight size={16} /></button>
        </div>
        {context && <div className="moon-inline">{context.characters.map(c =>
          <button className="moon-link" key={c.id} onClick={() => open("cast", c.id)}>{c.name}</button>)}</div>}
        {!!events.length && <details className="moon-fold"><summary>События романа</summary>
          {events.map(event => <button key={event.id} className="moon-link" onClick={() =>
            open("confusion", String(chapterOf(event.unlockedAt)))}>{event.label}<ArrowUpRight size={16} /></button>)}
        </details>}
      </div>
    </article>
    {graph ? <>
      <div className="moon-related">{portraits.map(p => <button key={p.id} aria-pressed={p.id === id}
        onClick={() => open("cast", p.id)}><img src={mediaUrl(p.image)} alt="" />{p.title}</button>)}</div>
      {!!education?.psychPortraits.length && <details className="moon-fold">
        <summary>Психологические портреты · {education.psychPortraits.length}</summary>
        {education.psychPortraits.map(p => <button key={p.id} className="moon-row"
          onClick={() => open("cast", `psych:${p.characterId}`)}>{p.title}<ArrowUpRight size={16} /></button>)}
      </details>}
      <details className="moon-fold"><summary>Связи героев</summary>
        {graph.edges.filter(e => e.to === id || e.from === id).map(e => {
          const other = portraits.find(p => p.id === (e.to === id ? e.from : e.to))
          return other && <button key={e.id} className="moon-row" onClick={() => open("cast", other.id)}>
            {other.title} · {e.relation}<ArrowUpRight size={16} /></button>
        })}
        <CastRelationGraph graph={graph} selectedId={id} selectedEdgeId={edge}
          onSelectNode={personId => open("cast", personId)} onSelectEdge={e => setEdge(e.id)} />
      </details>
    </> : <div className="master-atlas">
      <SchoolAtlasMap workId={data.workId} places={places} labels={world.layerLabels ?? {}}
        selectedId={id} onSelect={placeId => open("atlas", placeId)} />
    </div>}
  </>
}
