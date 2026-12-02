"use client"

import { useState } from "react"
import Link from "next/link"
import {
  BookOpen,
  Clapperboard,
  Compass,
  Hourglass,
  Minus,
  Plus,
  RotateCcw,
  Tv,
  X,
} from "lucide-react"
import { journeyPlaces, visitedJourneys } from "@/lib/journeys"
import { useStore } from "@/lib/store"
import { useAccess } from "@/lib/access-context"
import { getWork } from "@/lib/works"
import { mediaUrl } from "@/lib/media-url"
import type { WorkKind } from "@/lib/types"

const project = (longitude: number, latitude: number) => ({
  x: ((longitude + 180) / 360) * 1000,
  y: ((90 - latitude) / 180) * 500,
})
const countForm = (count: number, one: string, few: string, many: string) => {
  const form = new Intl.PluralRules("ru").select(count)
  return form === "one" ? one : form === "few" ? few : many
}
const formats = [
  { id: "all", label: "Всё", icon: Compass },
  { id: "book", label: "Книги", icon: BookOpen },
  { id: "film", label: "Фильмы", icon: Clapperboard },
  { id: "series", label: "Сериалы", icon: Tv },
] as const

export function JourneysView() {
  const { state, ready } = useStore()
  const { canAccessDepth, ready: accessReady } = useAccess()
  const [kind, setKind] = useState<WorkKind | "all">("all")
  const [mode, setMode] = useState<"places" | "eras">("places")
  const [era, setEra] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const visited = visitedJourneys(state.progress, canAccessDepth, kind)
  const shown = era ? visited.filter((p) => p.era === era) : visited
  const selected = shown.find((p) => p.id === selectedId)
  const eras = [
    ...new Set(
      visited.toSorted((a, b) => a.eraOrder - b.eraOrder).map((p) => p.era)
    ),
  ]
  const countries = new Set(visited.map((p) => p.country).filter(Boolean))
  const center = selected
    ? project(selected.longitude, selected.latitude)
    : { x: 500, y: 250 }
  const viewX = Math.min(1000 - 1000 / zoom, Math.max(0, center.x - 500 / zoom))
  const viewY = Math.min(500 - 500 / zoom, Math.max(0, center.y - 250 / zoom))
  return (
    <div className="journeys-page paper-surface">
      <div className="journeys-heading">
        <div>
          <p className="story-eyebrow">
            <Compass size={17} aria-hidden="true" />
            Мои путешествия
          </p>
          <h1>Миры, в которых я побывала</h1>
          <p className="story-subtitle">Места и эпохи из моих историй</p>
        </div>
        <div className="story-toggle" aria-label="Вид атласа">
          <button
            aria-pressed={mode === "places"}
            onClick={() => setMode("places")}
          >
            Места
          </button>
          <button
            aria-pressed={mode === "eras"}
            onClick={() => setMode("eras")}
          >
            Эпохи
          </button>
        </div>
      </div>
      <div className="journey-grid">
        <section
          className="journey-map-area"
          aria-label={
            mode === "places" ? "Карта путешествий" : "Эпохи моих историй"
          }
        >
          {mode === "places" ? (
            <div className="journey-map">
              <svg
                preserveAspectRatio="none"
                viewBox={`${viewX} ${viewY} ${1000 / zoom} ${500 / zoom}`}
                aria-label="Карта мест действия произведений"
                role="group"
              >
                <defs>
                  <filter id="land-grain">
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency=".04"
                      numOctaves="3"
                      result="noise"
                    />
                    <feBlend in="SourceGraphic" in2="noise" mode="soft-light" />
                  </filter>
                  <radialGradient id="pin-copper">
                    <stop offset="0" stopColor="#ffe8ac" />
                    <stop offset=".5" stopColor="#d58c42" />
                    <stop offset="1" stopColor="#773512" />
                  </radialGradient>
                </defs>
                <rect width="1000" height="500" fill="#244b3c" />
                <image
                  href="/art/world-map.webp"
                  x="0"
                  y="0"
                  width="1000"
                  height="500"
                  preserveAspectRatio="none"
                />
                <g className="map-graticule">
                  {[90, 180, 270, 360, 450].map((y) => (
                    <path key={y} d={`M0,${y} H1000`} />
                  ))}
                  {[125, 250, 375, 500, 625, 750, 875].map((x) => (
                    <path key={x} d={`M${x},0 V500`} />
                  ))}
                </g>
                <text x="165" y="200" className="map-ocean-label">
                  ТИХИЙ ОКЕАН
                </text>
                <text x="400" y="260" className="map-ocean-label">
                  АТЛАНТИКА
                </text>
                <text x="680" y="340" className="map-ocean-label">
                  ИНДИЙСКИЙ ОКЕАН
                </text>
                <g className="map-compass" transform="translate(80,100)">
                  <path d="M0,-40 L8,-8 L40,0 L8,8 L0,40 L-8,8 L-40,0 L-8,-8 Z" />
                  <path d="M0,-40 L0,40 M-40,0 H40" />
                  <text y="-48" textAnchor="middle">
                    N
                  </text>
                </g>
                {shown.map((place, index) => {
                  const p = project(place.longitude, place.latitude)
                  const selectedPin = place.id === selected?.id
                  return (
                    <g
                      key={place.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${place.name} — ${getWork(place.workId)?.title}`}
                      aria-pressed={selectedPin}
                      onClick={() => setSelectedId(place.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault()
                          setSelectedId(place.id)
                        }
                      }}
                      className="journey-pin"
                      transform={`translate(${p.x},${p.y})`}
                    >
                      {selectedPin && (
                        <circle r="18" className="journey-pin-halo" />
                      )}
                      <path
                        d="M0,4 C-3,-4 -9,-10 -9,-16 A9,9 0 1 1 9,-16 C9,-10 3,-4 0,4"
                        fill="url(#pin-copper)"
                      />
                      <circle cy="-16" r="3" fill="#ffe5ab" />
                      <rect
                        x={place.longitude > 0 ? 14 : -115}
                        y={index % 2 ? 4 : -38}
                        width="105"
                        height="24"
                        rx="3"
                        className="pin-label-paper"
                      />
                      <text
                        x={place.longitude > 0 ? 21 : -108}
                        y={index % 2 ? 21 : -21}
                        className="pin-label"
                      >
                        {place.name}
                      </text>
                    </g>
                  )
                })}
              </svg>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="map-cartographer"
                src="/art/fox-cartographer.webp"
                alt=""
              />
              <div className="map-zoom">
                <button
                  aria-label="Приблизить карту"
                  onClick={() => setZoom(Math.min(4, zoom + 0.5))}
                  disabled={zoom >= 4}
                >
                  <Plus size={19} />
                </button>
                <button
                  aria-label="Отдалить карту"
                  onClick={() => setZoom(Math.max(1, zoom - 0.5))}
                  disabled={zoom <= 1}
                >
                  <Minus size={19} />
                </button>
                <button
                  aria-label="Сбросить масштаб"
                  onClick={() => {
                    setZoom(1)
                    setSelectedId(null)
                  }}
                >
                  <RotateCcw size={17} />
                </button>
              </div>
              {selected && (
                <aside className="map-place-popup">
                  <button
                    className="popup-close"
                    aria-label="Закрыть место"
                    onClick={() => setSelectedId(null)}
                  >
                    <X size={18} />
                  </button>
                  <h2>{selected.name}</h2>
                  <p>{getWork(selected.workId)?.title}</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(selected.image)!} alt={selected.name} />
                  <p className="place-note">{selected.note ?? selected.era}</p>
                  <Link
                    href={`/work/${selected.workId}?tab=atlas`}
                    className="story-text-link"
                  >
                    Исследовать этот мир
                  </Link>
                </aside>
              )}
              {ready && accessReady && !shown.length && (
                <div className="map-empty">
                  <Compass size={32} />
                  <h2>
                    {era || kind !== "all"
                      ? "Здесь ещё нет остановок"
                      : "Твоё путешествие начинается"}
                  </h2>
                  <p>
                    {era || kind !== "all"
                      ? "Попробуй другой формат или эпоху."
                      : "Отметь прочитанную главу или просмотренную серию — первое место появится на карте."}
                  </p>
                  <Link href="/catalog" className="copper-button">
                    Выбрать историю
                  </Link>
                </div>
              )}
              {(!ready || !accessReady) && (
                <p className="map-loading" role="status">
                  Разворачиваем твой атлас…
                </p>
              )}
              <span className="map-attribution">
                География: Natural Earth · места действия, а не страны авторов
              </span>
            </div>
          ) : (
            <div className="era-full-view">
              <Hourglass size={30} />
              <h2>У каждой истории своё время</h2>
              {eras.length ? (
                eras.map((label) => (
                  <button
                    key={label}
                    aria-pressed={era === label}
                    onClick={() => setEra(era === label ? null : label)}
                  >
                    <span>{label}</span>
                    <small>
                      {visited
                        .filter((p) => p.era === label)
                        .map((p) => getWork(p.workId)?.title)
                        .join(" · ")}
                    </small>
                  </button>
                ))
              ) : (
                <p>Эпохи появятся вместе с первыми открытыми местами.</p>
              )}
            </div>
          )}
        </section>
        <aside className="journey-ledger">
          <Compass className="ledger-compass" aria-hidden="true" />
          <h2>Мой атлас</h2>
          <dl className="journey-totals">
            <div>
              <dt>{countForm(countries.size, "страна", "страны", "стран")}</dt>
              <dd>{countries.size}</dd>
            </div>
            <div>
              <dt>{countForm(visited.length, "место", "места", "мест")}</dt>
              <dd>{visited.length}</dd>
            </div>
            <div>
              <dt>{countForm(eras.length, "эпоха", "эпохи", "эпох")}</dt>
              <dd>{eras.length}</dd>
            </div>
          </dl>
          <div className="journey-format-filters">
            {formats.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                aria-pressed={kind === id}
                onClick={() => {
                  setKind(id)
                  setEra(null)
                  setSelectedId(null)
                }}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          <div className="journey-stop-list">
            {shown.length ? (
              shown.map((place) => (
                <button
                  key={place.id}
                  aria-pressed={selected?.id === place.id}
                  onClick={() => {
                    setSelectedId(place.id)
                    setMode("places")
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(place.image)!} alt="" />
                  <span>
                    <strong>{place.name}</strong>
                    <em>{getWork(place.workId)?.title}</em>
                  </span>
                </button>
              ))
            ) : (
              <p>
                Здесь соберутся места из твоих историй. Всё начинается с первой
                страницы.
              </p>
            )}
          </div>
          <Link href="/stats" className="story-text-link">
            Посмотреть мой вкус
          </Link>
        </aside>
      </div>
      <section className="journey-eras">
        <div className="section-heading">
          <Hourglass aria-hidden="true" />
          <h2>Путешествие во времени</h2>
          <span className="ink-rule" />
          {era && (
            <button onClick={() => setEra(null)} className="story-text-link">
              Все эпохи
            </button>
          )}
        </div>
        <div className="era-cards">
          {(eras.length
            ? eras
            : ["Античность", "1930-е", "1980-е", "1990-е"]
          ).map((label) => {
            const place = visited.find((p) => p.era === label)
            const preview = place ?? journeyPlaces.find((p) => p.era === label)!
            return (
              <button
                key={label}
                aria-pressed={era === label}
                onClick={() => {
                  if (place) {
                    setEra(era === label ? null : label)
                    setSelectedId(null)
                  }
                }}
                disabled={!place}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl(preview.image)!} alt="" />
                <span>{label}</span>
                {!place && <small>Ещё впереди</small>}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
