"use client"

import { getBookWorkspace } from "@/lib/book-workspaces"

import { useMemo, useState } from "react"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { buildAtlasPins, buildAtlasRails } from "@/lib/atlas"
import { layerTone } from "@/lib/layer-tone"
import {
  chapterFromBookmark,
  unlockHint,
} from "@/lib/unlock-hint"
import type { Bookmark, Work } from "@/lib/types"
import { mediaUrl } from "@/lib/media-url"
import { DEFAULT_PLACE_FOG_SRC } from "@/lib/world-assets"
import { useWorkWorld } from "@/lib/work-world-context"
import { cn } from "@/lib/utils"
import { MasterAtlas } from "./master-atlas"

function eventStamp(unlockedAt: Bookmark, index: number): string {
  if (unlockedAt.kind === "episode") {
    return `S${String(unlockedAt.season).padStart(2, "0")}E${String(unlockedAt.episode).padStart(2, "0")}`
  }
  const chapter = chapterFromBookmark(unlockedAt)
  return chapter ? `Глава ${chapter}` : `${index + 1}`
}

export function WorkAtlas({
  work,
  bookmark,
  onCharacter,
  onDiscuss,
  initialPlaceId,
}: {
  work: Work
  bookmark: Bookmark
  onCharacter?: (id: string) => void
  onDiscuss?: (id: string) => void
  initialPlaceId?: string
}) {
  const { ready, payload } = useWorkWorld()
  const world = payload?.world ?? null
  const pins = useMemo(
    () => (world ? buildAtlasPins(world, bookmark) : []),
    [world, bookmark]
  )
  const rails = useMemo(
    () => (world ? buildAtlasRails(world, bookmark) : []),
    [world, bookmark]
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)

  if (!ready) {
    return (
      <EchoPanel>
        <p className="text-sm text-[#d7cbb6]">Загружаем атлас…</p>
      </EchoPanel>
    )
  }

  if (!world) {
    return (
      <EchoPanel>
        <p className="text-sm text-[#d7cbb6]">
          Атлас для «{work.title}» появится вместе с закрытым миром в каталоге.
        </p>
      </EchoPanel>
    )
  }

  if (Boolean(getBookWorkspace(work.id))) {
    return (
      <MasterAtlas
        world={world}
        bookmark={bookmark}
        onCharacter={onCharacter}
        onDiscuss={onDiscuss}
        initialPlaceId={initialPlaceId}
      />
    )
  }

  const selected =
    pins.find((pin) => pin.id === selectedId) ??
    pins.find((pin) => pin.unlocked) ??
    null
  const lockedPlaces = pins.filter((pin) => !pin.unlocked).length
  const fogSrc =
    mediaUrl(
      world.placeFogSrc ?? payload?.placeFogSrc ?? DEFAULT_PLACE_FOG_SRC
    ) ?? DEFAULT_PLACE_FOG_SRC
  const planeNames = Object.values(
    world.layerLabels ?? payload?.layerLabels ?? {}
  ).join(" · ")

  return (
    <EchoPanel className="space-y-8">
      <EchoSectionTitle
        title="Атлас"
        subtitle={
          planeNames
            ? `Места планов — ${planeNames}. Открываются по закладке.`
            : "Места и планы мира. Открываются по закладке."
        }
        aside={
          lockedPlaces > 0 ? (
            <span className="text-sm text-[#d7cbb6]/70">
              ещё {lockedPlaces} в тумане
            </span>
          ) : null
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(16rem,0.85fr)]">
        <div className="grid content-start grid-cols-2 gap-3 self-start sm:grid-cols-3">
          {pins.map((pin) => {
            const active = selected?.id === pin.id
            const tone = layerTone(pin.layer, world.layerLabels?.[pin.layer])
            const hasImage = Boolean(pin.unlocked && pin.imageSrc)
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
                  {hasImage || !pin.unlocked ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={hasImage ? mediaUrl(pin.imageSrc)! : fogSrc}
                        alt=""
                        className={cn(
                          "h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]",
                          !pin.unlocked && "scale-110 opacity-55 blur-[2px] saturate-50"
                        )}
                        decoding="async"
                        loading="lazy"
                        draggable={false}
                      />
                    </>
                  ) : (
                    <div
                      className="h-full w-full"
                      style={{
                        background: `radial-gradient(circle at 30% 20%, ${tone.accent}55, transparent 55%), linear-gradient(145deg, #0d1a16, #1a2a24)`,
                      }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span
                    className={cn(
                      "absolute left-2 top-2 rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em]",
                      tone.badge
                    )}
                  >
                    {tone.label}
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
                {selected.unlocked && selected.imageSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaUrl(selected.imageSrc) ?? selected.imageSrc}
                    alt=""
                    className="h-full w-full object-cover"
                    decoding="async"
                    loading="lazy"
                    draggable={false}
                  />
                ) : (
                  <div
                    className={cn(
                      "h-full w-full",
                      !selected.unlocked && "opacity-70 saturate-50"
                    )}
                    style={{
                      background: selected.unlocked
                        ? `radial-gradient(circle at 40% 30%, ${layerTone(selected.layer).accent}66, transparent 50%), linear-gradient(160deg, #10241c, #07140f)`
                        : `url(${fogSrc}) center/cover`,
                    }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              </div>
              <div className="space-y-3 p-5">
                <span
                  className={cn(
                    "inline-flex rounded-full border px-2.5 py-1 text-[11px] uppercase tracking-[0.16em]",
                    layerTone(selected.layer, world.layerLabels?.[selected.layer])
                      .badge
                  )}
                >
                  {
                    layerTone(selected.layer, world.layerLabels?.[selected.layer])
                      .label
                  }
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
                    {onDiscuss ? (
                      <button
                        type="button"
                        className="copper-button mt-2"
                        onClick={() => onDiscuss(selected.id)}
                      >
                        Обсудить это место с лисом
                      </button>
                    ) : null}
                  </>
                ) : (
                  <>
                    <h4 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
                      В тумане
                    </h4>
                    <p className="text-sm leading-relaxed text-[#d7cbb6]/80">
                      Место уже на карте. Имя и смысл откроются{" "}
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
        <EchoSectionTitle
          title={rails.length > 2 ? "Хронологии" : "Две хронологии"}
        />
        <div
          className={cn(
            "grid gap-4",
            rails.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"
          )}
        >
          {rails.map((rail) => {
            const tone = layerTone(rail.axis, world.layerLabels?.[rail.axis])
            return (
              <div
                key={rail.axis}
                className="rounded-[1.4rem] border border-white/10 bg-black/25 p-4"
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h4
                    className="font-[family-name:var(--font-display)] text-xl"
                    style={{ color: tone.accent }}
                  >
                    {rail.label}
                  </h4>
                  {rail.lockedCount > 0 ? (
                    <span className="text-xs text-[#d7cbb6]/60">
                      +{rail.lockedCount} скрыто
                      {rail.nextUnlockLabel
                        ? ` · дальше с ${rail.nextUnlockLabel}`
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
                            background: tone.accent,
                            boxShadow: `0 0 12px ${tone.accent}88`,
                          }}
                        />
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#d7cbb6]/55">
                          {eventStamp(event.unlockedAt, index)}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-[#f4efe4]">
                          {event.label}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </EchoPanel>
  )
}
