"use client"

import { useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { buildAtlasPins, getPlaceContext } from "@/lib/atlas"
import { buildCastGraph } from "@/lib/cast-graph"
import { mediaUrl } from "@/lib/media-url"
import type { Bookmark } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { AnnaSave } from "./anna-journal"
import { chapterLabel, chapterOf } from "./anna-path"
import { CastRelationGraph } from "./cast-relation-graph"
import { openReadingView as open } from "./reading-screens"
import { SchoolAtlasMap } from "./school-atlas-map"
import { ZoomableImage } from "./zoomable-image"

export function AnnaPictures({ data, bookmark, tool, item }: {
  data: WorldClientPayload; bookmark: Bookmark; tool: "cast" | "gallery" | "atlas"; item?: string
}) {
  const [edge, setEdge] = useState<string | null>(null)
  const { unlocked, world, education, annaFocus } = data
  const focus = annaFocus?.at(-1)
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
    const plates = (annaFocus ?? []).flatMap(page => page.image ? [{
      kind: "plate" as const, id: String(page.chapter), title: unlocked.confusionNodes[page.chapter - 1]?.title ?? page.image.alt,
      image: page.image.src, chapter: page.chapter,
    }] : [])
    const unique = new Map([...plates, ...portraits, ...art, ...scenes].map(p => [p.image, p]))
    return <>
      <p className="anna-kicker">Лица, места и сцены</p><h2>Картинная галерея</h2>
      <div className="anna-cards">{[...unique.values()].sort((a, b) => b.chapter - a.chapter).map(p =>
        <figure key={p.image}>
          <ZoomableImage className="anna-plate" imgClassName={p.image?.includes("/portraits/") ? "anna-portrait" : undefined}
            src={mediaUrl(p.image)!} alt={p.title} />
          <figcaption>
            <button className="anna-link" onClick={() => open(p.kind === "character" ? "cast" : p.kind === "place" ? "atlas" : p.kind === "plate" ? "confusion" : "scenes", p.kind === "plate" ? `reading-${p.id}` : p.id)}>
              {p.title} <ArrowUpRight size={15} /></button>
            <AnnaSave kind={p.kind} id={p.id} chapter={p.chapter} />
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
  const featured = annaFocus?.findLast(f => cast ? f.people.includes(id) : f.place === id)
  return <>
    <article className="anna-chapter" id={cast ? `cast-detail-${data.workId}` : "master-place-detail"}
      aria-label={`${cast ? "Герой" : "Место"}: ${title}`}>
      {image && <ZoomableImage className="anna-plate" imgClassName={cast ? "anna-portrait" : undefined}
        loading="eager" src={mediaUrl(image)!} alt={person && person.portrait?.description ? `${title}. ${person.portrait.description}` : title} />}
      <div className="anna-copy">
        <p className="anna-kicker">{cast ? "Лица и судьбы" : "Атлас романа"}</p>
        <h2>{title}</h2><p>{person ? person.role : places.find(p => p.id === id)?.note}</p>
        {featured && <button className="anna-link" onClick={() => open("confusion", `reading-${featured.chapter}`)}>
          {chapterLabel(featured.chapter)} · {unlocked.confusionNodes[featured.chapter - 1].title} <ArrowUpRight size={16} />
        </button>}
        {cast && education?.psychPortraits.filter(p => p.characterId === id).map(p =>
          <details className="anna-fold" key={p.id} open={item === `psych:${id}`}><summary>{p.title}</summary>
            <p className="anna-kicker">Возможное прочтение</p>
            <p><strong>Чего хочет? </strong>{p.wants}</p>
            <p><strong>Чего боится? </strong>{p.fears}</p>
            <p><strong>Противоречие. </strong>{p.contradiction}</p>
            <p><strong>Выбор. </strong>{p.choice}</p>
          </details>)}
        <div className="anna-inline">
          <AnnaSave kind={current.kind} id={id} chapter={current.chapter} />
          <button className="anna-link" onClick={() => open("companion", `${current.kind}:${id}`)}>Обсудить с лисом <ArrowUpRight size={16} /></button>
        </div>
        {context && <div className="anna-inline">{context.characters.map(c =>
          <button className="anna-link" key={c.id} onClick={() => open("cast", c.id)}>{c.name}</button>)}</div>}
        {!!events.length && <details className="anna-fold"><summary>События романа</summary>
          {events.map(event => <button key={event.id} className="anna-link" onClick={() =>
            open("confusion", `reading-${chapterOf(event.unlockedAt)}`)}>{event.label}<ArrowUpRight size={16} /></button>)}
        </details>}
      </div>
    </article>
    {graph ? <>
      <div className="anna-related">{portraits.map(p => <button key={p.id} aria-pressed={p.id === id}
        onClick={() => open("cast", p.id)}><img src={mediaUrl(p.image)} alt="" />{p.title}</button>)}</div>
      {!!education?.psychPortraits.length && <details className="anna-fold">
        <summary>Психологические портреты · {education.psychPortraits.length}</summary>
        {education.psychPortraits.map(p => <button key={p.id} className="anna-row"
          onClick={() => open("cast", `psych:${p.characterId}`)}>{p.title}<ArrowUpRight size={16} /></button>)}
      </details>}
      <details className="anna-fold"><summary>Связи героев</summary>
        {graph.edges.filter(e => e.to === id || e.from === id).map(e => {
          const other = portraits.find(p => p.id === (e.to === id ? e.from : e.to))
          return other && <button key={e.id} className="anna-row" onClick={() => open("cast", other.id)}>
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
