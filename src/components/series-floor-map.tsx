"use client"

import { useMemo, useState } from "react"
import { mediaUrl } from "@/lib/media-url"
import type { Place } from "@/lib/types"
import type { SeriesWorldAxis } from "@/lib/series-shell"

export type SeriesFloorMapProps = {
  boardSrc: string
  places: readonly Place[]
  axes: readonly SeriesWorldAxis[]
  axisLabels: Record<string, string>
  selectedId?: string | null
  onSelect: (placeId: string) => void
  title?: string
  lead?: string
}

/** Cinema-style set board with place pins — not SchoolAtlas / literary watercolor. */
export function SeriesFloorMap({
  boardSrc,
  places,
  axes,
  axisLabels,
  selectedId = null,
  onSelect,
  title = "Схема мира",
  lead = "Условный план осей сериала. Открытые места — точками; выберите пин, чтобы перейти к карточке и событиям.",
}: SeriesFloorMapProps) {
  const [axis, setAxis] = useState("all")
  const pinned = useMemo(
    () =>
      places
        .filter((place) => place.name && place.map)
        .map((place, index) => ({
          ...place,
          number: index + 1,
          x: place.map!.x,
          y: place.map!.y,
        })),
    [places]
  )
  const visible = pinned.filter((place) => axis === "all" || place.layer === axis)

  if (pinned.length === 0) return null

  return (
    <div className="series-floor-map">
      <header className="series-floor-map-intro">
        <h3>{title}</h3>
        <p>{lead}</p>
      </header>
      <div className="series-floor-map-toolbar" role="group" aria-label="Оси на схеме">
        <button type="button" aria-pressed={axis === "all"} onClick={() => setAxis("all")}>
          Все
        </button>
        {axes.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={axis === item.id}
            onClick={() => setAxis(item.id)}
          >
            {axisLabels[item.id] ?? item.label}
          </button>
        ))}
      </div>
      <div className="series-floor-map-scroll" role="region" tabIndex={0} aria-label="Схема мест сериала">
        <div className="series-floor-map-board">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="series-floor-map-art" src={mediaUrl(boardSrc)} alt="" aria-hidden="true" />
          {visible.map((place) => (
            <button
              key={place.id}
              type="button"
              className="series-floor-map-pin"
              style={{ left: `${place.x}%`, top: `${place.y}%` }}
              data-label={place.name}
              title={place.name}
              aria-label={`На схеме: ${place.number}. ${place.name}`}
              aria-pressed={selectedId === place.id}
              onClick={() => onSelect(place.id)}
            >
              <span>{place.number}</span>
            </button>
          ))}
        </div>
      </div>
      <ol className="series-floor-map-key">
        {visible.map((place) => (
          <li key={place.id}>
            <button
              type="button"
              aria-pressed={selectedId === place.id}
              onClick={() => onSelect(place.id)}
            >
              <span>{place.number}</span>
              <span>
                {place.name}
                <small>
                  {axisLabels[place.layer ?? ""] ?? place.layer ?? "место"}
                </small>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
