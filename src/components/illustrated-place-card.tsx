"use client"

import { mediaUrl } from "@/lib/media-url"
import { ZoomableImage } from "./zoomable-image"

/** Illustrated place card: enlarge still, discuss separately. */
export function IllustratedPlaceCard({
  name,
  note,
  imageSrc,
  onDiscuss,
}: {
  name: string
  note?: string
  imageSrc?: string
  onDiscuss: () => void
}) {
  const src = mediaUrl(imageSrc)
  return (
    <article className="prestige-place-card">
      {src ? (
        <ZoomableImage
          src={src}
          alt={name}
          caption={name}
          width={1200}
          height={900}
          imgClassName="film-level-art"
          className="film-card-zoom"
        />
      ) : null}
      <h3>{name}</h3>
      {note ? <p>{note}</p> : null}
      <button type="button" className="prestige-place-card-action" onClick={onDiscuss}>
        Обсудить место
      </button>
    </article>
  )
}
