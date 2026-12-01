"use client"

import { useMemo, useState } from "react"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import {
  buildAtlasPins,
  buildAtlasRails,
  type AtlasPlacePin,
} from "@/lib/atlas"
import type { Bookmark, PlaceLayer, Work } from "@/lib/types"
import { getWorld } from "@/lib/worlds"
import { cn } from "@/lib/utils"

const LAYER_TONE: Record<
  PlaceLayer,
  { pin: string; glow: string; badge: string; label: string }
> = {
  moscow: {
    pin: "#d4a05a",
    glow: "rgba(212,160,90,0.45)",
    badge: "text-[#f0d7a8] border-[#d4a05a]/35 bg-[#d4a05a]/10",
    label: "Москва",
  },
  pilate: {
    pin: "#9eb6c2",
    glow: "rgba(158,182,194,0.4)",
    badge: "text-[#c5d5dd] border-[#9eb6c2]/35 bg-[#9eb6c2]/10",
    label: "Ершалаим",
  },
}

export function WorkAtlas({
  work,
  bookmark,
}: {
  work: Work
  bookmark: Bookmark
}) {
  const world = getWorld(work.id)
  const pins = useMemo(
    () => (world ? buildAtlasPins(world, bookmark) : []),
    [world, bookmark]
  )
  const rails = useMemo(
    () => (world ? buildAtlasRails(world, bookmark) : []),
    [world, bookmark]
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoverId, setHoverId] = useState<string | null>(null)

  if (!world) {
    return (
      <EchoPanel>
        <p className="text-sm text-[#d7cbb6]">
          Атлас для «{work.title}» появится вместе с закрытым миром в каталоге.
        </p>
      </EchoPanel>
    )
  }

  const selected =
    pins.find((pin) => pin.id === selectedId) ??
    pins.find((pin) => pin.unlocked) ??
    null
  const lockedPlaces = pins.filter((pin) => !pin.unlocked).length
  const activeId = hoverId ?? selected?.id ?? null

  return (
    <EchoPanel className="space-y-8">
      <EchoSectionTitle
        title="Атлас"
        subtitle="Два плана одной книги — Москва и слой романа о Пилате. Точки открываются по закладке."
        aside={
          lockedPlaces > 0 ? (
            <span className="text-sm text-[#d7cbb6]/70">
              ещё {lockedPlaces} мест в тумане
            </span>
          ) : null
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(15rem,0.75fr)]">
        <div className="relative min-h-[22rem] overflow-hidden rounded-[1.6rem] border border-white/10 bg-[#07140f]/70">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              backgroundImage: `
                radial-gradient(ellipse at 30% 40%, rgba(212,160,90,0.16), transparent 42%),
                radial-gradient(ellipse at 78% 45%, rgba(120,150,170,0.18), transparent 40%),
                linear-gradient(135deg, rgba(16,36,28,0.95), rgba(7,20,15,0.9))
              `,
            }}
          />
          <svg
            viewBox="0 0 100 70"
            className="relative z-[1] h-auto w-full"
            role="img"
            aria-label="Карта мест мира"
          >
            <defs>
              <filter id="atlas-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="1.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Moscow plane */}
            <path
              d="M6 10 C 18 4, 42 6, 52 18 C 58 26, 54 48, 40 58 C 22 70, 8 52, 6 34 Z"
              fill="rgba(212,160,90,0.07)"
              stroke="rgba(212,160,90,0.28)"
              strokeWidth="0.35"
              strokeDasharray="1.2 0.8"
            />
            <text
              x="18"
              y="14"
              fill="rgba(240,215,168,0.7)"
              style={{ fontSize: 3.2 }}
            >
              Москва
            </text>

            {/* Pilate plane */}
            <path
              d="M58 12 C 72 6, 90 10, 94 28 C 96 44, 88 60, 72 62 C 60 64, 54 48, 56 30 Z"
              fill="rgba(158,182,194,0.08)"
              stroke="rgba(158,182,194,0.3)"
              strokeWidth="0.35"
              strokeDasharray="1.2 0.8"
            />
            <text
              x="70"
              y="16"
              fill="rgba(197,213,221,0.75)"
              style={{ fontSize: 3.2 }}
            >
              Ершалаим
            </text>

            {/* Soft bridge between planes */}
            <path
              d="M48 34 Q 54 30 60 34"
              fill="none"
              stroke="rgba(244,239,228,0.18)"
              strokeWidth="0.4"
              strokeDasharray="0.8 0.8"
            />

            {pins.map((pin) => (
              <AtlasPin
                key={pin.id}
                pin={pin}
                active={activeId === pin.id}
                onSelect={() => setSelectedId(pin.id)}
                onHover={setHoverId}
              />
            ))}
          </svg>
        </div>

        <aside className="rounded-[1.5rem] border border-white/10 bg-black/30 p-5">
          {selected ? (
            <div className="space-y-3">
              <span
                className={cn(
                  "inline-flex rounded-full border px-2.5 py-1 text-[11px] uppercase tracking-[0.16em]",
                  LAYER_TONE[selected.layer].badge
                )}
              >
                {LAYER_TONE[selected.layer].label}
              </span>
              {selected.unlocked ? (
                <>
                  <h4 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
                    {selected.name}
                  </h4>
                  {selected.note ? (
                    <p className="text-sm leading-relaxed text-[#d7cbb6]/88">
                      {selected.note}
                    </p>
                  ) : null}
                </>
              ) : (
                <>
                  <h4 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
                    В тумане
                  </h4>
                  <p className="text-sm leading-relaxed text-[#d7cbb6]/80">
                    Место уже намечено на карте, но имя и смысл откроются
                    дальше по закладке.
                  </p>
                </>
              )}
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-[#d7cbb6]/80">
              Выберите точку на карте — справа появится карточка места.
            </p>
          )}
        </aside>
      </div>

      <section className="space-y-4">
        <EchoSectionTitle title="Две хронологии" />
        <div className="grid gap-4 md:grid-cols-2">
          {rails.map((rail) => (
            <div
              key={rail.axis}
              className="rounded-[1.4rem] border border-white/10 bg-black/25 p-4"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <h4
                  className={cn(
                    "font-[family-name:var(--font-display)] text-xl",
                    rail.axis === "moscow" ? "text-[#f0d7a8]" : "text-[#c5d5dd]"
                  )}
                >
                  {rail.label}
                </h4>
                {rail.lockedCount > 0 ? (
                  <span className="text-xs text-[#d7cbb6]/60">
                    +{rail.lockedCount} скрыто
                  </span>
                ) : null}
              </div>
              {rail.events.length === 0 ? (
                <p className="text-sm text-[#d7cbb6]/65">
                  События этой линии ещё за закладкой.
                </p>
              ) : (
                <ol className="relative space-y-4 border-l border-white/15 pl-4">
                  {rail.events.map((event, index) => (
                    <li key={event.id} className="relative">
                      <span
                        className="absolute -left-[1.15rem] top-1.5 size-2.5 rounded-full"
                        style={{
                          background:
                            rail.axis === "moscow" ? "#d4a05a" : "#9eb6c2",
                          boxShadow: `0 0 12px ${
                            rail.axis === "moscow"
                              ? "rgba(212,160,90,0.55)"
                              : "rgba(158,182,194,0.45)"
                          }`,
                        }}
                      />
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#d7cbb6]/55">
                        {index + 1}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-[#f4efe4]">
                        {event.label}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          ))}
        </div>
      </section>
    </EchoPanel>
  )
}

function AtlasPin({
  pin,
  active,
  onSelect,
  onHover,
}: {
  pin: AtlasPlacePin
  active: boolean
  onSelect: () => void
  onHover: (id: string | null) => void
}) {
  const tone = LAYER_TONE[pin.layer]
  const r = active ? 2.4 : pin.unlocked ? 1.9 : 1.5

  return (
    <g
      className="cursor-pointer"
      onClick={onSelect}
      onMouseEnter={() => onHover(pin.id)}
      onMouseLeave={() => onHover(null)}
      filter={active ? "url(#atlas-glow)" : undefined}
    >
      {!pin.unlocked ? (
        <circle
          cx={pin.x}
          cy={pin.y}
          r={r + 1.2}
          fill="none"
          stroke="rgba(215,203,182,0.35)"
          strokeWidth="0.35"
          strokeDasharray="0.7 0.7"
        />
      ) : null}
      <circle
        cx={pin.x}
        cy={pin.y}
        r={r}
        fill={pin.unlocked ? tone.pin : "rgba(20,30,26,0.95)"}
        stroke={pin.unlocked ? "#f4efe4" : "rgba(215,203,182,0.35)"}
        strokeWidth={active ? 0.55 : 0.35}
        style={{
          filter: pin.unlocked ? `drop-shadow(0 0 2px ${tone.glow})` : undefined,
        }}
      />
      {pin.unlocked ? (
        <text
          x={pin.x}
          y={pin.y + 5.2}
          textAnchor="middle"
          fill="#f4efe4"
          style={{ fontSize: 2.6 }}
        >
          {pin.name.length > 16 ? `${pin.name.slice(0, 15)}…` : pin.name}
        </text>
      ) : (
        <text
          x={pin.x}
          y={pin.y + 5}
          textAnchor="middle"
          fill="rgba(215,203,182,0.45)"
          style={{ fontSize: 2.4 }}
        >
          ?
        </text>
      )}
      <title>
        {pin.unlocked ? pin.name : "Место ещё скрыто закладкой"}
      </title>
    </g>
  )
}
