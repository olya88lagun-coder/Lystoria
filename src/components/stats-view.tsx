"use client"

import Link from "next/link"
import { useMemo } from "react"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { formatBookmark } from "@/lib/bookmark"
import { selectNotes } from "@/lib/notes"
import { useStore } from "@/lib/store"
import type { WorkKind } from "@/lib/types"
import { works } from "@/lib/works"

const kindLabels: Record<WorkKind, string> = {
  book: "Книги",
  film: "Фильмы",
  series: "Сериалы",
}

function share(values: Record<string, number>) {
  const total = Object.values(values).reduce((sum, value) => sum + value, 0) || 1
  return Object.entries(values)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({
      label,
      value,
      percent: Math.round((value / total) * 100),
    }))
}

function touchedProgress(
  progress: ReturnType<ReturnType<typeof useStore>["getProgress"]>
) {
  if (progress.status === "in_progress" || progress.status === "finished") {
    return true
  }
  if (progress.bookmark.kind === "chapter" && progress.bookmark.index > 0) {
    return true
  }
  if (progress.bookmark.kind === "episode" && progress.bookmark.episode > 0) {
    return true
  }
  if (progress.bookmark.kind === "timecode" && progress.bookmark.seconds > 0) {
    return true
  }
  return progress.bookmark.kind === "moment" && progress.bookmark.label.length > 0
}

export function StatsView() {
  const { state, ready, resetAll, getProgress } = useStore()

  const stats = useMemo(() => {
    const touched = works.filter((work) => touchedProgress(getProgress(work.id)))
    const finished = touched.filter(
      (work) => getProgress(work.id).status === "finished"
    )
    const genres: Record<string, number> = {}
    const countries: Record<string, number> = {}
    const kinds: Record<string, number> = {}

    for (const work of touched.length ? touched : works) {
      if (work.genre) genres[work.genre] = (genres[work.genre] ?? 0) + 1
      if (work.country) countries[work.country] = (countries[work.country] ?? 0) + 1
      const kindKey = kindLabels[work.kind]
      kinds[kindKey] = (kinds[kindKey] ?? 0) + 1
    }

    const blanks = works.filter((work) => !touchedProgress(getProgress(work.id)))

    return {
      touched: touched.length,
      finished: finished.length,
      notes: selectNotes(state.notes).length,
      chats: state.chats.filter((item) => item.role === "user").length,
      genres: share(genres),
      countries: share(countries),
      kinds: share(kinds),
      blanks,
      sample: touched.length === 0,
      streak: state.streak.count,
      sparks: state.sparks,
    }
  }, [getProgress, state])

  return (
    <div className="space-y-5">
      <EchoPanel className="space-y-3">
        <p className="text-sm uppercase tracking-[0.22em] text-[#d4a05a]/90">
          Книги, фильмы и сериалы
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#f4efe4] sm:text-5xl">
          Мой вкус
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#d7cbb6]/85">
          Ваши жанры, страны и форматы. Здесь видно, какие истории вы уже
          исследовали и что ещё можно открыть.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <span className="rounded-full border border-white/10 bg-black/25 px-3 py-1 text-sm text-[#f4efe4]">
            серия {ready ? stats.streak : "—"}
          </span>
          <span className="rounded-full border border-white/10 bg-black/25 px-3 py-1 text-sm text-[#f4efe4]">
            {ready ? stats.sparks : "—"} искр
          </span>
          <Link
            href="/words"
            className="rounded-full border border-[#d4a05a]/35 bg-[#d4a05a]/10 px-3 py-1 text-sm text-[#f0d7a8] hover:bg-[#d4a05a]/20"
          >
            Ритуал ума →
          </Link>
        </div>
      </EchoPanel>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Открыто", stats.touched],
          ["Закончено", stats.finished],
          ["Заметки", stats.notes],
          ["Разговоры", stats.chats],
        ].map(([label, value]) => (
          <EchoPanel key={label as string} className="!p-5">
            <p className="text-sm text-[#d7cbb6]/75">{label}</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-4xl text-[#f4efe4]">
              {ready ? value : "—"}
            </p>
          </EchoPanel>
        ))}
      </div>

      {stats.sample && (
        <p className="rounded-[1.5rem] border border-[#d4a05a]/30 bg-[#d4a05a]/10 px-4 py-3 text-sm text-[#f0d7a8]">
          Пока нет личной статистики — ниже образец по стартовой полке. Сдвиньте
          закладку в закрытом мире — вкус станет вашим.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {[
          ["Жанры", stats.genres],
          ["Страны", stats.countries],
          ["Форматы", stats.kinds],
        ].map(([title, rows]) => (
          <EchoPanel key={title as string} className="space-y-4">
            <EchoSectionTitle title={title as string} />
            <div className="space-y-4">
              {(rows as { label: string; percent: number }[]).map((row) => (
                <div key={row.label}>
                  <div className="mb-1 flex justify-between text-sm text-[#d7cbb6]">
                    <span>{row.label}</span>
                    <span>{row.percent}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-black/30">
                    <div
                      className="h-full rounded-full bg-[#d4a05a] transition-all duration-700"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </EchoPanel>
        ))}
      </div>

      <EchoPanel className="space-y-4">
        <EchoSectionTitle
          title="Белые пятна"
          subtitle="Произведения, к которым вы ещё не притронулись закладкой."
        />
        <div className="flex flex-wrap gap-2">
          {stats.blanks.length === 0 ? (
            <p className="text-sm text-[#d7cbb6]/70">
              Пустых мест нет — вы коснулись всей стартовой полки.
            </p>
          ) : (
            stats.blanks.map((work) => (
              <Link
                key={work.id}
                href={`/work/${work.id}`}
                className="rounded-full border border-white/10 bg-black/25 px-3 py-1.5 text-sm text-[#f4efe4] transition hover:border-[#d4a05a]/40"
              >
                {work.title}
                <span className="ml-2 text-xs text-[#d7cbb6]/60">
                  {formatBookmark(getProgress(work.id).bookmark)}
                </span>
              </Link>
            ))
          )}
        </div>
      </EchoPanel>

      <button
        type="button"
        onClick={resetAll}
        className="text-sm text-[#d7cbb6]/60 underline-offset-4 hover:text-[#f4efe4] hover:underline"
      >
        Сбросить локальные данные Листории
      </button>
    </div>
  )
}
