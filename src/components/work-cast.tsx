"use client"

import { isUnlocked } from "@/lib/bookmark"
import type { Bookmark, Work } from "@/lib/types"
import { getUnlockedWorld, getWorld } from "@/lib/worlds"

export function WorkCast({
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
        Для «{work.title}» пока нет курируемого списка героев. Когда мир
        появится в каталоге Эхо, связи откроются по закладке.
      </span>
    )
  }

  const relations = world.relations.filter((r) => isUnlocked(r.unlockedAt, bookmark))
  const lockedChars = world.characters.length - unlocked.characters.length
  const lockedRel = world.relations.length - relations.length

  return (
    <div className="space-y-6 rounded-[2rem] border border-white/10 bg-white/5 p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
          Герои и связи
        </h3>
        {lockedChars > 0 && (
          <span className="text-sm text-[#d7cbb6]/70">
            ещё {lockedChars} гер. закрыто закладкой
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {unlocked.characters.map((character) => (
          <article
            key={character.id}
            className="rounded-2xl border border-white/10 bg-black/20 p-4"
          >
            <h4 className="font-[family-name:var(--font-display)] text-xl text-[#f4efe4]">
              {character.name}
            </h4>
            {character.role && (
              <p className="mt-1 text-sm text-[#d4a05a]/90">{character.role}</p>
            )}
            <ul className="mt-3 space-y-1 text-sm text-[#d7cbb6]">
              {relations
                .filter((r) => r.from === character.id || r.to === character.id)
                .map((r) => {
                  const other =
                    r.from === character.id
                      ? unlocked.characters.find((c) => c.id === r.to)
                      : unlocked.characters.find((c) => c.id === r.from)
                  if (!other) return null
                  return (
                    <li key={`${r.from}-${r.to}-${r.relation}`}>
                      {r.relation} · {other.name}
                    </li>
                  )
                })}
            </ul>
          </article>
        ))}
      </div>

      {unlocked.characters.length === 0 && (
        <p className="text-sm text-[#d7cbb6]/70">
          Двиньте закладку вперёд — герои появятся по мере сюжета.
        </p>
      )}

      {lockedRel > 0 && unlocked.characters.length > 0 && (
        <p className="text-xs text-[#d7cbb6]/60">
          Связей скрыто: {lockedRel}
        </p>
      )}
    </div>
  )
}