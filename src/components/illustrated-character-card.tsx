"use client"

import { mediaUrl } from "@/lib/media-url"

/** Whole illustrated character card opens discussion — shared by film worlds. */
export function IllustratedCharacterCard({
  name,
  role,
  imageSrc,
  onDiscuss,
  children,
}: {
  name: string
  role?: string
  imageSrc?: string
  onDiscuss: () => void
  children?: React.ReactNode
}) {
  return (
    <button type="button" className="film-character-card" onClick={onDiscuss} aria-label={`Герой: ${name}`}>
      {imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="film-character-art" src={mediaUrl(imageSrc)} width={768} height={1024} loading="lazy" alt="" />
      ) : null}
      {children}
      <h3>{name}</h3>
      {role ? <p>{role}</p> : null}
      <span className="film-character-card-action">Обсудить героя</span>
    </button>
  )
}
