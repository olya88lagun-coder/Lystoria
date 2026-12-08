"use client"

import { mediaUrl } from "@/lib/media-url"

/** Whole illustrated place card opens discussion — shared by film worlds. */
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
  return (
    <button type="button" className="prestige-place-card" onClick={onDiscuss} aria-label={`Место: ${name}`}>
      {imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="film-level-art" src={mediaUrl(imageSrc)} width={1200} height={900} loading="lazy" alt="" />
      ) : null}
      <h3>{name}</h3>
      {note ? <p>{note}</p> : null}
      <span className="prestige-place-card-action">Обсудить место</span>
    </button>
  )
}
