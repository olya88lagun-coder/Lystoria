"use client"

import { mediaUrl } from "@/lib/media-url"
import { ZoomableImage } from "./zoomable-image"

/** Illustrated character card: enlarge portrait, discuss separately. */
export function IllustratedCharacterCard({
  anchorId,
  name,
  role,
  imageSrc,
  onDiscuss,
  children,
}: {
  anchorId?: string
  name: string
  role?: string
  imageSrc?: string
  onDiscuss: () => void
  children?: React.ReactNode
}) {
  const src = mediaUrl(imageSrc)
  return (
    <article id={anchorId} tabIndex={anchorId ? -1 : undefined} className="film-character-card">
      {src ? (
        <ZoomableImage
          src={src}
          alt={name}
          caption={name}
          width={768}
          height={1024}
          imgClassName="film-character-art"
          className="film-card-zoom"
        />
      ) : null}
      {children}
      <h3>{name}</h3>
      {role ? <p>{role}</p> : null}
      <button type="button" className="film-character-card-action" onClick={onDiscuss}>
        Обсудить героя
      </button>
    </article>
  )
}
