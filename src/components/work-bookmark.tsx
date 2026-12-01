"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatBookmark } from "@/lib/bookmark"
import { useStore } from "@/lib/store"
import type { Bookmark, Work } from "@/lib/types"
import { getWorld } from "@/lib/worlds"

export function WorkBookmark({ work }: { work: Work }) {
  const { getProgress, setBookmark } = useStore()
  const progress = getProgress(work.id)
  const world = getWorld(work.id)
  const [draft, setDraft] = useState<Bookmark>(() => progress.bookmark)

  // Sync only when switching works — do not depend on bookmark object identity
  // (getProgress may allocate a fresh default each render before first save).
  useEffect(() => {
    setDraft(getProgress(work.id).bookmark)
  }, [work.id, getProgress])

  function save(patch: Bookmark) {
    setDraft(patch)
    setBookmark(work.id, patch)
  }

  return (
    <div className="space-y-6 rounded-[2rem] border border-white/10 bg-white/5 p-6">
      <div>
        <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
          Закладка
        </h3>
        <p className="mt-1 text-sm text-[#d7cbb6]/75">
          Сейчас: {formatBookmark(progress.bookmark)}. Собеседник и атлас
          видят только то, что уже «открыто» до этой точки.
        </p>
      </div>

      {work.kind === "book" && world?.chapterGuides && (
        <div className="space-y-3">
          <label className="block text-sm text-[#d7cbb6]">Глава</label>
          <select
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-[#f4efe4] outline-none"
            value={draft.kind === "chapter" ? draft.index : 0}
            onChange={(e) => {
              const index = Number(e.target.value)
              const guide = world.chapterGuides?.find((g) => g.index === index)
              save({
                kind: "chapter",
                index,
                label: guide?.label ?? (index > 0 ? `Глава ${index}` : "Начало"),
              })
            }}
          >
            <option value={0} className="text-black">
              Начало — ещё не открыто
            </option>
            {world.chapterGuides.map((guide) => (
              <option key={guide.index} value={guide.index} className="text-black">
                {guide.label}
              </option>
            ))}
          </select>
          {draft.kind === "chapter" && draft.index > 0 && (
            <p className="rounded-2xl bg-black/20 p-4 text-sm leading-6 text-[#d7cbb6]">
              {world.chapterGuides.find((g) => g.index === draft.index)?.hint}
            </p>
          )}
        </div>
      )}

      {work.kind === "book" && !world?.chapterGuides && (
        <div className="space-y-3">
          <label className="block text-sm text-[#d7cbb6]">Номер главы</label>
          <Input
            type="number"
            min={0}
            className="border-white/10 bg-black/20 text-[#f4efe4]"
            value={draft.kind === "chapter" ? draft.index : 0}
            onChange={(e) => {
              const index = Math.max(0, Number(e.target.value))
              save({
                kind: "chapter",
                index,
                label: index > 0 ? `Глава ${index}` : "Начало",
              })
            }}
          />
        </div>
      )}

      {work.kind === "series" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-[#d7cbb6]">Сезон</label>
            <Input
              type="number"
              min={1}
              className="border-white/10 bg-black/20 text-[#f4efe4]"
              value={draft.kind === "episode" ? draft.season : 1}
              onChange={(e) => {
                const season = Math.max(1, Number(e.target.value))
                const episode = draft.kind === "episode" ? draft.episode : 1
                save({
                  kind: "episode",
                  season,
                  episode,
                  label: `Сезон ${season}, серия ${episode}`,
                })
              }}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-[#d7cbb6]">Серия</label>
            <Input
              type="number"
              min={1}
              className="border-white/10 bg-black/20 text-[#f4efe4]"
              value={draft.kind === "episode" ? draft.episode : 1}
              onChange={(e) => {
                const episode = Math.max(1, Number(e.target.value))
                const season = draft.kind === "episode" ? draft.season : 1
                save({
                  kind: "episode",
                  season,
                  episode,
                  label: `Сезон ${season}, серия ${episode}`,
                })
              }}
            />
          </div>
        </div>
      )}

      {work.kind === "film" && (
        <div className="space-y-3">
          <label className="block text-sm text-[#d7cbb6]">
            Момент (секунды от начала)
          </label>
          <Input
            type="number"
            min={0}
            className="border-white/10 bg-black/20 text-[#f4efe4]"
            value={draft.kind === "timecode" ? draft.seconds : 0}
            onChange={(e) => {
              const seconds = Math.max(0, Number(e.target.value))
              save({
                kind: "timecode",
                seconds,
                label: seconds > 0 ? `На ${formatBookmark({ kind: "timecode", seconds, label: "" })}` : "Начало",
              })
            }}
          />
        </div>
      )}

      {!work.hasWorld && (
        <div className="space-y-3">
          <label className="block text-sm text-[#d7cbb6]">Подпись момента</label>
          <Input
            className="border-white/10 bg-black/20 text-[#f4efe4]"
            placeholder="Например: после разговора у колодца"
            value={draft.kind === "moment" ? draft.label : ""}
            onChange={(e) => {
              save({ kind: "moment", label: e.target.value.trim() || "Момент" })
            }}
          />
          <Button
            type="button"
            className="bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
            onClick={() => {
              if (draft.kind === "moment" && draft.label) {
                setBookmark(work.id, draft)
              }
            }}
          >
            Сохранить момент
          </Button>
        </div>
      )}
    </div>
  )
}