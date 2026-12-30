"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { clampCamera, mapFrame, panCamera, zoomCamera } from "@/lib/map-camera"
import Link from "next/link"
import {
  BookOpen,
  Clapperboard,
  Compass,
  Hourglass,
  Minus,
  Maximize2,
  Minimize2,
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
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 })
  const { x: viewX, y: viewY, zoom } = camera
  const [frame, setFrame] = useState({ width: 1000, height: 500 })
  const frameRef = useRef(frame)
  const [expanded, setExpanded] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const mapRef = useRef<SVGSVGElement>(null)
  const mapArea = useRef<HTMLElement>(null)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!expanded) return
    const dialog = dialogRef.current
    dialog?.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = overflow
      expandButton.current?.focus()
    }
  }, [expanded])
  useEffect(() => {
    const svg = mapRef.current
    if (!svg) return
    const resize = new ResizeObserver(([entry]) => {
      const next = mapFrame(entry.contentRect.width, entry.contentRect.height)
      const previous = frameRef.current
      if (
        Math.abs(next.width - previous.width) < 0.1 &&
        Math.abs(next.height - previous.height) < 0.1
      )
        return
      frameRef.current = next
      setFrame(next)
      setCamera((c) =>
        clampCamera(
          {
            ...c,
            x: c.x + (previous.width - next.width) / (2 * c.zoom),
            y: c.y + (previous.height - next.height) / (2 * c.zoom),
          },
          next
        )
      )
    })
    resize.observe(svg)
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const bounds = svg.getBoundingClientRect()
      setCamera((c) =>
        zoomCamera(
          c,
          c.zoom * Math.exp(-event.deltaY * 0.0015),
          (event.clientX - bounds.left) / bounds.width,
          (event.clientY - bounds.top) / bounds.height,
          frameRef.current
        )
      )
    }
    svg.addEventListener("wheel", wheel, { passive: false })
    return () => {
      resize.disconnect()
      svg.removeEventListener("wheel", wheel)
    }
  }, [expanded, mode])
  function selectPlace(id: string) {
    setSelectedId(id)
    const place = shown.find((p) => p.id === id)
    if (place) {
      const point = project(place.longitude, place.latitude)
      setCamera((c) =>
        clampCamera(
          {
            ...c,
            x: point.x - frame.width / (2 * c.zoom),
            y: point.y - frame.height / (2 * c.zoom),
          },
          frame
        )
      )
    }
  }
  const visited = visitedJourneys(state.progress, canAccessDepth, kind)
  const shown = era ? visited.filter((p) => p.era === era) : visited
  const selected = shown.find((p) => p.id === selectedId)
  const eras = [
    ...new Set(
      visited.toSorted((a, b) => a.eraOrder - b.eraOrder).map((p) => p.era)
    ),
  ]
  // Keep the focused pin when several stories share a city. All stops stay in the list.
  const pins: typeof shown = []
  for (const place of selected ? [selected, ...shown.filter(p => p !== selected)] : shown) {
    const p = project(place.longitude, place.latitude)
    if (!pins.some(pin => {
      const q = project(pin.longitude, pin.latitude)
      return Math.abs(p.x - q.x) < 21 && Math.abs(p.y - q.y) < 28
    })) pins.push(place)
  }
  const placeCount = new Set(visited.map(place => place.name)).size
  const countries = new Set(visited.map((p) => p.country).filter(Boolean))
  const mapCanvas = (
    <div className="journey-map">
      <svg
        ref={mapRef}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          const dx =
            event.key === "ArrowLeft"
              ? -60
              : event.key === "ArrowRight"
                ? 60
                : 0
          const dy =
            event.key === "ArrowUp" ? -40 : event.key === "ArrowDown" ? 40 : 0
          if (dx || dy) {
            event.preventDefault()
            setCamera((c) =>
              clampCamera(
                { ...c, x: c.x + dx / c.zoom, y: c.y + dy / c.zoom },
                frame
              )
            )
          }
        }}
        onPointerDown={(event) => {
          if (
            event.button !== 0 ||
            (event.target as Element).closest('[role="button"]')
          )
            return
          drag.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
          }
          event.currentTarget.setPointerCapture(event.pointerId)
          event.currentTarget.classList.add("is-panning")
        }}
        onPointerMove={(event) => {
          const previous = drag.current
          if (!previous || previous.id !== event.pointerId) return
          const bounds = event.currentTarget.getBoundingClientRect()
          setCamera((c) =>
            panCamera(
              c,
              event.clientX - previous.x,
              event.clientY - previous.y,
              bounds.width,
              bounds.height,
              frame
            )
          )
          drag.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
          }
        }}
        onPointerUp={(event) => {
          drag.current = null
          event.currentTarget.classList.remove("is-panning")
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId)
        }}
        onPointerCancel={(event) => {
          drag.current = null
          event.currentTarget.classList.remove("is-panning")
        }}
        preserveAspectRatio="none"
        viewBox={`${viewX} ${viewY} ${frame.width / zoom} ${frame.height / zoom}`}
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
        {pins.toReversed().map((place, index) => {
          const p = project(place.longitude, place.latitude)
          const selectedPin = place.id === selected?.id
          const labelWidth = Math.max(105, place.name.length * 8 + 18)
          const labelX = place.longitude > 0 ? 14 : -labelWidth - 10
          return (
            <g
              key={place.id}
              role="button"
              tabIndex={0}
              aria-label={`${place.name} — ${getWork(place.workId)?.title}`}
              aria-pressed={selectedPin}
              onClick={() => selectPlace(place.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  selectPlace(place.id)
                }
              }}
              className="journey-pin"
              transform={`translate(${p.x},${p.y})`}
            >
              {selectedPin && <circle r="18" className="journey-pin-halo" />}
              <path
                d="M0,4 C-3,-4 -9,-10 -9,-16 A9,9 0 1 1 9,-16 C9,-10 3,-4 0,4"
                fill="url(#pin-copper)"
              />
              <circle cy="-16" r="3" fill="#ffe5ab" />
              {(selectedPin || pins.length === 1) && <>
                <rect
                  x={labelX}
                  y={index % 2 ? 4 : -38}
                  width={labelWidth}
                  height="24"
                  rx="3"
                  className="pin-label-paper"
                />
                <text
                  x={labelX + 7}
                  y={index % 2 ? 21 : -21}
                  className="pin-label"
                >
                  {place.name}
                </text>
              </>}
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
      <button
        ref={expanded ? undefined : expandButton}
        className="map-expand"
        aria-label={
          expanded ? "Свернуть карту" : "Развернуть карту на весь экран"
        }
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
        <span>{expanded ? "Свернуть · Esc" : "На весь экран"}</span>
      </button>
      <span className="map-help">Перемещайте карту · для масштаба нажмите + или −</span>
      <div className="map-zoom">
        <button
          aria-label="Приблизить карту"
          onClick={() =>
            setCamera((c) => zoomCamera(c, c.zoom + 0.5, 0.5, 0.5, frame))
          }
          disabled={zoom >= 4}
        >
          <Plus size={19} />
        </button>
        <button
          aria-label="Отдалить карту"
          onClick={() =>
            setCamera((c) => zoomCamera(c, c.zoom - 0.5, 0.5, 0.5, frame))
          }
          disabled={zoom <= 1}
        >
          <Minus size={19} />
        </button>
        <button
          aria-label="Сбросить масштаб"
          onClick={() => {
            setCamera({
              x: (1000 - frame.width) / 2,
              y: (500 - frame.height) / 2,
              zoom: 1,
            })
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
          Разворачиваем ваш атлас…
        </p>
      )}
      <span className="map-attribution">
        География: Natural Earth · места действия, а не страны авторов
      </span>
    </div>
  )
  return (
    <div className="journeys-page paper-surface">
      <div className="journeys-heading">
        <div>
          <p className="story-eyebrow">
            <Compass size={17} aria-hidden="true" />
            Мои путешествия
          </p>
          <h1>Мои путешествия по историям</h1>
          <p className="story-subtitle"><Link className="pass-link" href="/passport">Литературный паспорт →</Link></p>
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
          ref={mapArea}
          className="journey-map-area"
          aria-label={
            mode === "places" ? "Карта путешествий" : "Эпохи моих историй"
          }
        >
          {mode === "places" ? (
            expanded ? (
              createPortal(
                <dialog
                  ref={dialogRef}
                  className="journey-fullscreen-dialog"
                  aria-label="Карта путешествий на весь экран"
                  onCancel={() => setExpanded(false)}
                  onClose={() => setExpanded(false)}
                >
                  {mapCanvas}
                </dialog>,
                document.body
              )
            ) : (
              mapCanvas
            )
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
              <dt>{countForm(placeCount, "место", "места", "мест")}</dt>
              <dd>{placeCount}</dd>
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
                    selectPlace(place.id)
                    setMode("places")
                    // On a stacked layout the map may be entirely above the list.
                    const area = mapArea.current
                    if (area && area.getBoundingClientRect().top < 0) {
                      area.scrollIntoView({ block: "center" })
                    }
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
                Здесь соберутся места из ваших историй. Поставьте первую закладку.
              </p>
            )}
          </div>
          <Link href="/stats" className="story-text-link">
            Мой вкус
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
