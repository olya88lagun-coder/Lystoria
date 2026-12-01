"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { formatBookmark } from "@/lib/bookmark"
import { useStore } from "@/lib/store"
import type { Bookmark, Work } from "@/lib/types"
import { useWorkWorld } from "@/lib/work-world-context"
import { syncBookmarkToServer } from "@/lib/sync-progress"

function episodeKey(season: number, episode: number) {
  return `${season}-${episode}`
}

export function WorkBookmark({ work }: { work: Work }) {
  const { getProgress, setBookmark } = useStore()
  const { ready, payload } = useWorkWorld()
  const progress = getProgress(work.id)
  const [draft, setDraft] = useState<Bookmark>(() => progress.bookmark)
  const chapterGuides = payload?.chapterGuides ?? []
  const episodeGuides = payload?.episodeGuides ?? []
  const maxChapter = chapterGuides.length
    ? Math.max(...chapterGuides.map((g) => g.index))
    : 0
  const episodeCount = episodeGuides.length

  useEffect(() => {
    setDraft(getProgress(work.id).bookmark)
  }, [work.id, getProgress])

  async function save(patch: Bookmark) {
    setDraft(patch)
    setBookmark(work.id, patch)
    void syncBookmarkToServer(work.id, patch)
  }

  if (!ready && work.hasWorld) {
    return (
      <EchoPanel>
        <p className="text-sm text-[#d7cbb6]">Загружаем сетку закладки…</p>
      </EchoPanel>
    )
  }

  function saveChapter(index: number) {
    if (index <= 0) {
      void save({ kind: "chapter", index: 0, label: "Начало" })
      return
    }
    const guide = chapterGuides.find((g) => g.index === index)
    void save({
      kind: "chapter",
      index,
      label: guide?.label ?? `Глава ${index}`,
    })
  }

  function saveEpisode(season: number, episode: number) {
    if (episode <= 0) {
      void save({ kind: "episode", season, episode: 0, label: "Начало" })
      return
    }
    const guide = episodeGuides.find(
      (g) => g.season === season && g.episode === episode
    )
    void save({
      kind: "episode",
      season,
      episode,
      label:
        guide?.label ??
        `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`,
    })
  }

  function saveEpisodeByIndex(index: number) {
    if (index <= 0) {
      const season = draft.kind === "episode" ? draft.season : 1
      void save({ kind: "episode", season, episode: 0, label: "Начало" })
      return
    }
    const guide = episodeGuides[index - 1]
    if (!guide) return
    void saveEpisode(guide.season, guide.episode)
  }

  const currentChapter = draft.kind === "chapter" ? draft.index : 0
  const currentEpisode = draft.kind === "episode" ? draft.episode : 0
  const currentSeason = draft.kind === "episode" ? draft.season : 1
  const episodeIndex =
    draft.kind === "episode" && draft.episode > 0
      ? episodeGuides.findIndex(
          (g) => g.season === draft.season && g.episode === draft.episode
        ) + 1
      : 0
  const chapterPct =
    maxChapter > 0 ? Math.round((currentChapter / maxChapter) * 100) : 0
  const episodePct =
    episodeCount > 0 ? Math.round((episodeIndex / episodeCount) * 100) : 0
  const selectValue =
    episodeIndex > 0
      ? episodeKey(currentSeason, currentEpisode)
      : "0"

  return (
    <EchoPanel className="space-y-6">
      <EchoSectionTitle
        title="Закладка"
        subtitle="Отметьте, где вы сейчас. Собеседник, герои и атлас откроют только то, что уже позади."
      />

      {work.kind === "book" && chapterGuides.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-[#d7cbb6]/75">Прогресс по миру</p>
              <p className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
                {currentChapter === 0
                  ? "Ещё не начали"
                  : `Глава ${currentChapter} из ${maxChapter}`}
              </p>
            </div>
            <span className="rounded-full border border-[#d4a05a]/30 bg-[#d4a05a]/10 px-3 py-1 text-sm text-[#f0d7a8]">
              {chapterPct}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-black/35">
            <div
              className="h-full rounded-full bg-[#d4a05a] transition-[width] duration-500"
              style={{ width: `${chapterPct}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full border-white/15 bg-black/20 text-[#f4efe4] hover:bg-white/10"
              disabled={currentChapter <= 0}
              onClick={() => saveChapter(currentChapter - 1)}
            >
              ← Предыдущая
            </Button>
            <Button
              type="button"
              className="rounded-full bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
              disabled={currentChapter >= maxChapter}
              onClick={() => saveChapter(currentChapter + 1)}
            >
              {currentChapter === 0 ? "Открыть главу 1" : "Следующая →"}
            </Button>
          </div>

          {currentChapter === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-black/25 p-4 text-sm leading-6 text-[#d7cbb6]">
              Поставьте первую главу — появятся герои, места и вопросы к
              собеседнику без спойлеров вперёд.
            </p>
          ) : null}

          <div className="space-y-3">
            <label className="block text-sm text-[#d7cbb6]">Или выбрать главу</label>
            <select
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-[#f4efe4] outline-none"
              value={currentChapter}
              onChange={(e) => saveChapter(Number(e.target.value))}
            >
              <option value={0} className="text-black">
                Начало — ещё не открыто
              </option>
              {chapterGuides.map((guide) => (
                <option
                  key={guide.index}
                  value={guide.index}
                  className="text-black"
                >
                  {guide.label}
                </option>
              ))}
            </select>
            {currentChapter > 0 && (
              <p className="rounded-2xl bg-black/20 p-4 text-sm leading-6 text-[#d7cbb6]">
                {chapterGuides.find((g) => g.index === currentChapter)?.hint}
              </p>
            )}
          </div>
        </div>
      )}

      {work.kind === "book" && chapterGuides.length === 0 && (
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

      {work.kind === "series" && episodeGuides.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-[#d7cbb6]/75">Прогресс по миру</p>
              <p className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
                {episodeIndex === 0
                  ? "Ещё не начали"
                  : `Серия ${episodeIndex} из ${episodeCount}`}
              </p>
            </div>
            <span className="rounded-full border border-[#d4a05a]/30 bg-[#d4a05a]/10 px-3 py-1 text-sm text-[#f0d7a8]">
              {episodePct}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-black/35">
            <div
              className="h-full rounded-full bg-[#d4a05a] transition-[width] duration-500"
              style={{ width: `${episodePct}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full border-white/15 bg-black/20 text-[#f4efe4] hover:bg-white/10"
              disabled={episodeIndex <= 0}
              onClick={() => saveEpisodeByIndex(episodeIndex - 1)}
            >
              ← Предыдущая
            </Button>
            <Button
              type="button"
              className="rounded-full bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
              disabled={episodeIndex >= episodeCount}
              onClick={() => saveEpisodeByIndex(episodeIndex + 1)}
            >
              {episodeIndex === 0 ? "Открыть серию 1" : "Следующая →"}
            </Button>
          </div>

          {episodeIndex === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-black/25 p-4 text-sm leading-6 text-[#d7cbb6]">
              Отметьте первую серию — откроются герои станции, места и вопросы
              без забегания вперёд по сезону.
            </p>
          ) : null}

          <div className="space-y-3">
            <label className="block text-sm text-[#d7cbb6]">Или выбрать серию</label>
            <select
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-[#f4efe4] outline-none"
              value={selectValue}
              onChange={(e) => {
                const value = e.target.value
                if (value === "0") {
                  void saveEpisode(currentSeason || 1, 0)
                  return
                }
                const [seasonRaw, episodeRaw] = value.split("-")
                void saveEpisode(Number(seasonRaw), Number(episodeRaw))
              }}
            >
              <option value="0" className="text-black">
                Начало — ещё не открыто
              </option>
              {episodeGuides.map((guide) => (
                <option
                  key={episodeKey(guide.season, guide.episode)}
                  value={episodeKey(guide.season, guide.episode)}
                  className="text-black"
                >
                  {guide.label}
                </option>
              ))}
            </select>
            {episodeIndex > 0 && (
              <p className="rounded-2xl bg-black/20 p-4 text-sm leading-6 text-[#d7cbb6]">
                {
                  episodeGuides.find(
                    (g) =>
                      g.season === currentSeason && g.episode === currentEpisode
                  )?.hint
                }
              </p>
            )}
            {episodeIndex >= episodeCount && episodeCount > 0 ? (
              <p className="text-xs text-[#d7cbb6]/65">
                Вы у конца сетки серий этого мира — всё открытое уже доступно.
              </p>
            ) : null}
          </div>
        </div>
      )}

      {work.kind === "series" && episodeGuides.length === 0 && (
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
                const episode = draft.kind === "episode" ? draft.episode : 0
                void save({
                  kind: "episode",
                  season,
                  episode,
                  label:
                    episode > 0
                      ? `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`
                      : "Начало",
                })
              }}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-[#d7cbb6]">Серия</label>
            <Input
              type="number"
              min={0}
              className="border-white/10 bg-black/20 text-[#f4efe4]"
              value={draft.kind === "episode" ? draft.episode : 0}
              onChange={(e) => {
                const episode = Math.max(0, Number(e.target.value))
                const season = draft.kind === "episode" ? draft.season : 1
                void save({
                  kind: "episode",
                  season,
                  episode,
                  label:
                    episode > 0
                      ? `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`
                      : "Начало",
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
