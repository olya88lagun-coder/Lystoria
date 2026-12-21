"use client"

import { useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { buildAtlasPins, getPlaceContext } from "@/lib/atlas"
import { buildCastGraph } from "@/lib/cast-graph"
import type { DiscussionTarget } from "@/lib/discussion-target"
import { mediaUrl } from "@/lib/media-url"
import type { Bookmark } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { CastRelationGraph } from "./cast-relation-graph"
import { SaveKeepsake } from "./master-journal"
import { chapterName } from "./master-trail"
import { openReadingView as openView } from "./reading-screens"
import { SchoolAtlasMap } from "./school-atlas-map"
import { SchoolVisualGallery } from "./school-book-chrome"
import { ZoomableImage } from "./zoomable-image"

type Picture = {
  id: string; title: string; src?: string; chapter: number; kind: "portrait" | "art"
}

const chapterOf = (mark: Bookmark) => mark.kind === "chapter" ? mark.index : 0
const byFocus = (id: string) => (a: Picture, b: Picture) =>
  Number(b.id === id) - Number(a.id === id) || b.chapter - a.chapter

function Plate({ picture, gallery }: { picture: Picture; gallery?: boolean }) {
  const { title, src, kind, id } = picture
  const url = mediaUrl(src)
  if (!url) return null
  return <figure data-plate={kind}>
    <ZoomableImage src={url} alt={title} className="folio-art" loading={gallery ? "lazy" : "eager"} />
    {gallery && <figcaption>
      <button className="reading-link" onClick={() => openView(kind === "art" ? "atlas" : "cast", id)}>
        {title} <ArrowUpRight size={16} />
      </button>
      <SaveKeepsake {...picture} />
    </figcaption>}
  </figure>
}

export function MasterPictures({ data, tool, bookmark, item, onDiscuss }: {
  data: WorldClientPayload; tool: "cast" | "atlas" | "gallery"; bookmark: Bookmark
  item?: string; onDiscuss: (target: DiscussionTarget) => void
}) {
  const [edge, setEdge] = useState<string | null>(null)
  const { unlocked, world, leaves = [] } = data
  const current = leaves.at(-1)
  if (!world || !current) return null
  const portraits = unlocked.characters.map<Picture>(c => ({
    kind: "portrait", title: c.name, id: c.id, src: c.portrait?.imageSrc, chapter: chapterOf(c.unlockedAt),
  })).sort(byFocus(current.person))
  const art = unlocked.places.map<Picture>(p => ({
    kind: "art", title: p.name, id: p.id, src: p.imageSrc, chapter: chapterOf(p.unlockedAt),
  })).sort(byFocus(current.placeId))
  if (tool === "gallery") return <>
    <p className="edition-kicker">Иллюстрации · {chapterName(current.chapter)}</p>
    <h2>Места и лица</h2>
    <div className="album-landscapes">{art.map(picture => <Plate key={picture.id} picture={picture} gallery />)}</div>
    <h2>Портреты</h2>
    <div className="album-portraits">{portraits.map(picture => <Plate key={picture.id} picture={picture} gallery />)}</div>
    <details className="folio-more"><summary>Заставки к частям романа</summary>
      <SchoolVisualGallery workId={data.workId} chapter={current.chapter} />
    </details>
  </>

  const cast = tool === "cast"
  const pictures = cast ? portraits : art
  const selected = pictures.find(p => p.id === item) ?? pictures[0]
  if (!selected) return null
  const { id, title } = selected
  const person = cast && unlocked.characters.find(c => c.id === id)
  const place = !cast && unlocked.places.find(p => p.id === id)
  const context = place ? getPlaceContext(world, id, bookmark) : null
  const events = context?.events ?? unlocked.timeline.filter(e => e.characterIds?.includes(id))
  const graph = cast && buildCastGraph(world, bookmark, 900)
  const connections = graph ? graph.edges.filter(e => e.to === id || e.from === id) : []
  const featured = leaves.findLast(leaf => (cast ? leaf.person : leaf.placeId) === id)
  return <>
    <article className="folio-spread" id={cast ? `cast-detail-${data.workId}` : "master-place-detail"}
      aria-label={`${cast ? "Герой" : "Место"}: ${title}`}>
      <Plate picture={selected} />
      <div className="folio-copy">
        <p className="edition-kicker">{cast ? "Герои и судьбы" : "География романа"}</p>
        <h2>{title}</h2>
        <p>{person ? person.portrait?.description : place && place.note}</p>
        {featured && <button className="reading-link" onClick={() => openView("scenes", String(featured.chapter))}>
          {chapterName(featured.chapter)} · {featured.title} <ArrowUpRight size={16} />
        </button>}
        {!!context?.characters.length && <div className="folio-links">
          {context.characters.map(c => <button className="reading-link" key={c.id} onClick={() => openView("cast", c.id)}>{c.name}</button>)}
        </div>}
        <div className="folio-links">
          <button className="edition-action" onClick={() => onDiscuss({ kind: cast ? "character" : "place", id })}>Обсудить с лисом</button>
          <SaveKeepsake {...selected} />
        </div>
      </div>
    </article>
    <div className="album-index" aria-label={cast ? "Портреты" : "Места"}>
      {pictures.map(p => <button key={p.id} aria-pressed={id === p.id} onClick={() => openView(tool, p.id)}>
        <img src={mediaUrl(p.src)} alt="" loading="lazy" />{p.title}
      </button>)}
    </div>
    {!!events.length && <details className="folio-more"><summary>События романа</summary>
      {events.map(event => <button key={event.id} className="reading-link" onClick={() => openView("scenes", String(chapterOf(event.unlockedAt)))}>
        {chapterName(chapterOf(event.unlockedAt))} · {event.label} <ArrowUpRight size={16} />
      </button>)}
    </details>}
    {graph ? <details className="folio-more"><summary>Связи героев</summary>
      {connections.map(link => {
        const other = portraits.find(p => p.id === (link.to === id ? link.from : link.to))
        return other && <button className="reading-link" key={link.id} onClick={() => openView("cast", other.id)}>
          {other.title} · {link.relation} <ArrowUpRight size={16} />
        </button>
      })}
      <CastRelationGraph graph={graph} selectedId={id} selectedEdgeId={edge}
        onSelectNode={selectedId => openView("cast", selectedId)} onSelectEdge={e => setEdge(e.id)} />
    </details> : <div className="master-atlas">
      <SchoolAtlasMap workId={data.workId} places={buildAtlasPins(world, bookmark).filter(p => p.unlocked)}
        selectedId={id} labels={world.layerLabels ?? {}} onSelect={selectedId => openView("atlas", selectedId)} />
    </div>}
  </>
}
