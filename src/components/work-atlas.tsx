"use client"

import { useMemo, useState } from "react"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { buildAtlasPins, buildAtlasRails } from "@/lib/atlas"
import {
  chapterFromBookmark,
  unlockHint,
} from "@/lib/unlock-hint"
import type { Bookmark, PlaceLayer, Work } from "@/lib/types"
import { getWorld } from "@/lib/worlds"
import { MASTER_PLACE_FOG_SRC } from "@/lib/worlds/master-and-margarita"
import { cn } from "@/lib/utils"

const LAYER_TONE: Record<
  PlaceLayer,
  { badge: string; label: string; accent: string }
> = {
  moscow: {
    badge: "text-[#f0d7a8] border-[#d4a05a]/35 bg-[#d4a05a]/10",
    label: "Москва",
    accent: "#d4a05a",
  },
  pilate: {
    badge: "text-[#c5d5dd] border-[#9eb6c2]/35 bg-[#9eb6c2]/10",
    label: "Ершалаим",
    accent: "#9eb6c2",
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

  return (
    <EchoPanel className="space-y-8">
      <EchoSectionTitle
        title="Атлас"
        subtitle="Места двух планов — Москва и Ершалаим. Картинки открываются по закладке."
        aside={
          lockedPlaces > 0 ? (
            <span className="text-sm text-[#d7cbb6]/70">
              ещё {lockedPlaces} в тумане
            </span>
          ) : null
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(16rem,0.85fr)]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {pins.map((pin) => {
            const active = selected?.id === pin.id
            const src =
              pin.unlocked && pin.imageSrc
                ? pin.imageSrc
                : MASTER_PLACE_FOG_SRC
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => setSelectedId(pin.id)}
                aria-pressed={active}
                className={cn(
                  "group overflow-hidden rounded-[1.25rem] border text-left transition",
                  active
                    ? "border-[#d4a05a]/55 ring-1 ring-[#d4a05a]/35 shadow-[0_16px_40px_rgba(212,160,90,0.18)]"
                    : "border-white/10 hover:border-white/25"
                )}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-black/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    className={cn(
                      "h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]",
                      !pin.unlocked && "scale-110 opacity-55 blur-[2px] saturate-50"
                    )}
                    draggable={false}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span
                    className={cn(
                      "absolute left-2 top-2 rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em]",
                      LAYER_TONE[pin.layer].badge
                    )}
                  >
                    {LAYER_TONE[pin.layer].label}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-2.5">
                    <span className="block text-sm text-[#f4efe4]">
                      {pin.unlocked ? pin.name : "В тумане"}
                    </span>
                    {!pin.unlocked ? (
                      <span className="mt-0.5 inline-flex rounded-full bg-black/55 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#f0d7a8] ring-1 ring-[#d4a05a]/35">
                        откроется {unlockHint(pin.unlockedAt)}
                      </span>
                    ) : null}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        <aside className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/30">
          {selected ? (
            <div>
              <div className="relative aspect-[4/3] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    selected.unlocked && selected.imageSrc
                      ? selected.imageSrc
                      : MASTER_PLACE_FOG_SRC
                  }
                  alt=""
                  className={cn(
                    "h-full w-full object-cover",
                    !selected.unlocked && "opacity-60 blur-[1px] saturate-50"
                  )}
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              </div>
              <div className="space-y-3 p-5">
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
                      Картина места уже есть. Имя и смысл откроются{" "}
                      {unlockHint(selected.unlockedAt)}.
                    </p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <p className="p-5 text-sm leading-relaxed text-[#d7cbb6]/80">
              Выберите место — справа откроется крупный кадр.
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
                    {rail.nextUnlockChapter
                      ? ` · дальше с гл. ${rail.nextUnlockChapter}`
                      : ""}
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
                          background: LAYER_TONE[rail.axis].accent,
                          boxShadow: `0 0 12px ${LAYER_TONE[rail.axis].accent}88`,
                        }}
                      />
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#d7cbb6]/55">
                        {chapterFromBookmark(event.unlockedAt)
                          ? `Глава ${chapterFromBookmark(event.unlockedAt)}`
                          : `${index + 1}`}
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
