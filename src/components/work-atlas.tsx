"use client"

import type { Bookmark, Work } from "@/lib/types"
import { getUnlockedWorld, getWorld } from "@/lib/worlds"

export function WorkAtlas({
  work,
  bookmark,
}: {
  work: Work
  bookmark: Bookmark
}) {
  const world = getWorld(work.id)
  const unlocked = getUnlockedWorld(work.id, bookmark)

  if (!world) {
    return (
      <span className="rounded-[2rem] border border-white/10 bg-white/5 p-6 text-sm text-[#d7cbb6]">
        Атлас для «{work.title}» появится вместе с закрытым миром в каталоге.
      </span>
    )
  }

  const lockedPlaces = world.places.length - unlocked.places.length
  const lockedTime = world.timeline.length - unlocked.timeline.length

  return (
    <div className="space-y-8 rounded-[2rem] border border-white/10 bg-white/5 p-6">
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
            Места
          </h3>
          {lockedPlaces > 0 && (
            <span className="text-sm text-[#d7cbb6]/70">
              ещё {lockedPlaces} закрыто
            </span>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {unlocked.places.map((place) => (
            <article
              key={place.id}
              className="rounded-2xl border border-white/10 bg-black/20 p-4"
            >
              <h4 className="text-lg text-[#f4efe4]">{place.name}</h4>
              {place.note && (
                <p className="mt-2 text-sm leading-6 text-[#d7cbb6]/85">
                  {place.note}
                </p>
              )}
            </article>
          ))}
        </div>
        {unlocked.places.length === 0 && (
          <p className="text-sm text-[#d7cbb6]/70">Места откроются по закладке.</p>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
            Хронология
          </h3>
          {lockedTime > 0 && (
            <span className="text-sm text-[#d7cbb6]/70">
              ещё {lockedTime} событий закрыто
            </span>
          )}
        </div>
        <ol className="space-y-3 border-l border-[#d4a05a]/40 pl-4">
          {unlocked.timeline.map((event) => (
            <li key={event.id} className="relative">
              <span className="absolute -left-[1.15rem] top-2 size-2 rounded-full bg-[#d4a05a]" />
              <p className="font-medium text-[#f4efe4]">{event.label}</p>
              {event.axis && (
                <p className="text-xs uppercase tracking-wider text-[#d7cbb6]/60">
                  {event.axis}
                </p>
              )}
            </li>
          ))}
        </ol>
        {unlocked.timeline.length === 0 && (
          <p className="text-sm text-[#d7cbb6]/70">
            Линия времени появится дальше по сюжету.
          </p>
        )}
      </section>
    </div>
  )
}