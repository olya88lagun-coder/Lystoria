"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { formatBookmark } from "@/lib/bookmark"
import { useStore } from "@/lib/store"
import type { Bookmark, Work } from "@/lib/types"
import { getWorld } from "@/lib/worlds"
import { syncBookmarkToServer } from "@/lib/sync-progress"

export function WorkBookmark({ work }: { work: Work }) {
  const { getProgress, setBookmark } = useStore()
  const progress = getProgress(work.id)
  const world = getWorld(work.id)
  const [draft, setDraft] = useState<Bookmark>(() => progress.bookmark)
  const guides = world?.chapterGuides ?? []
  const maxChapter = guides.length
    ? Math.max(...guides.map((g) => g.index))
    : 0

  useEffect(() => {
    setDraft(getProgress(work.id).bookmark)
  }, [work.id, getProgress])

  async function save(patch: Bookmark) {
    setDraft(patch)
    setBookmark(work.id, patch)
    void syncBookmarkToServer(work.id, patch)
  }

  function saveChapter(index: number) {
    if (index <= 0) {
      void save({ kind: "chapter", index: 0, label: "Начало" })
      return
    }
    const guide = guides.find((g) => g.index === index)
    void save({
      kind: "chapter",
      index,
      label: guide?.label ?? `Глава ${index}`,
    })
  }

  const currentIndex = draft.kind === "chapter" ? draft.index : 0
  const progressPct =
    maxChapter > 0 ? Math.round((currentIndex / maxChapter) * 100) : 0

  return (
    <EchoPanel className="space-y-6">
      <EchoSectionTitle
        title="Закладка"
        subtitle="Отметьте, где вы сейчас. Собеседник, герои и атлас откроют только то, что уже позади."
      />

      {work.kind === "book" && guides.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-[#d7cbb6]/75">Прогресс по миру</p>
              <p className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
                {currentIndex === 0
                  ? "Ещё не начали"
                  : `Глава ${currentIndex} из ${maxChapter}`}
              </p>
            </div>
            <span className="rounded-full border border-[#d4a05a]/30 bg-[#d4a05a]/10 px-3 py-1 text-sm text-[#f0d7a8]">
              {progressPct}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-black/35">
            <div
              className="h-full rounded-full bg-[#d4a05a] transition-[width] duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full border-white/15 bg-black/20 text-[#f4efe4] hover:bg-white/10"
              disabled={currentIndex <= 0}
              onClick={() => saveChapter(currentIndex - 1)}
            >
              ← Предыдущая
            </Button>
            <Button
              type="button"
              className="rounded-full bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
              disabled={currentIndex >= maxChapter}
              onClick={() => saveChapter(currentIndex + 1)}
            >
              {currentIndex === 0 ? "Открыть главу 1" : "Следующая →"}
            </Button>
          </div>

          {currentIndex === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-black/25 p-4 text-sm leading-6 text-[#d7cbb6]">
              Поставьте первую главу — появятся герои у пруда, места Москвы и
              вопросы к собеседнику без спойлеров вперёд.
            </p>
          ) : null}

          <div className="space-y-3">
            <label className="block text-sm text-[#d7cbb6]">Или выбрать главу</label>
            <select
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-[#f4efe4] outline-none"
              value={currentIndex}
              onChange={(e) => saveChapter(Number(e.target.value))}
            >
              <option value={0} className="text-black">
                Начало — ещё не открыто
              </option>
              {guides.map((guide) => (
                <option
                  key={guide.index}
                  value={guide.index}
                  className="text-black"
                >
                  {guide.label}
                </option>
              ))}
            </select>
            {currentIndex > 0 && (
              <p className="rounded-2xl bg-black/20 p-4 text-sm leading-6 text-[#d7cbb6]">
                {guides.find((g) => g.index === currentIndex)?.hint}
              </p>
            )}
            {currentIndex >= maxChapter && maxChapter > 0 ? (
              <p className="text-xs text-[#d7cbb6]/65">
                Вы у конца сетки глав этого мира — всё открытое уже доступно.
              </p>
            ) : null}
          </div>
        </div>
      )}

      {work.kind === "book" && guides.length === 0 && (
        <div className="space-y-3">
          <label className="block text-sm text-[#d7cbb6]">Номер главы</label>
          <Input
            type="number"
            min={0}
            className="border-white/10 bg-black/20 text-[#f4efe4]"
            value={draft.kind === "chapter" ? draft.index : 0}
            onChange={(e) => {
              const index = Math.max(0, Number(e.target.value))
              void save({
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
                void save({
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
                void save({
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
              void save({
                kind: "timecode",
                seconds,
                label:
                  seconds > 0
                    ? `На ${formatBookmark({ kind: "timecode", seconds, label: "" })}`
                    : "Начало",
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
              void save({
                kind: "moment",
                label: e.target.value.trim() || "Момент",
              })
            }}
          />
        </div>
      )}
    </EchoPanel>
  )
}
