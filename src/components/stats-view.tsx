"use client"

import Link from "next/link"
import { useMemo, useRef } from "react"
import { BookCover } from "./book-cover"
import { kindName } from "@/lib/story-links"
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

  const resetDialog = useRef<HTMLDialogElement>(null)
  const stats = useMemo(() => {
    const touched = works.filter((work) => touchedProgress(getProgress(work.id)))
    const finished = touched.filter(
      (work) => getProgress(work.id).status === "finished"
    )
    const genres: Record<string, number> = {}
    const countries: Record<string, number> = {}
    const kinds: Record<string, number> = {}

    for (const work of touched) {
      if (work.genre) genres[work.genre] = (genres[work.genre] ?? 0) + 1
      if (work.country) countries[work.country] = (countries[work.country] ?? 0) + 1
      const kindKey = kindLabels[work.kind]
      kinds[kindKey] = (kinds[kindKey] ?? 0) + 1
    }

    const favorites = share(genres)
    const blanks = works.filter(work => !touchedProgress(getProgress(work.id)))
    const suggestions = blanks.map(work => ({
      work,
      affinity: (work.genre ? genres[work.genre] ?? 0 : 0) * 3 + (kinds[kindLabels[work.kind]] ?? 0),
    })).sort((a, b) => b.affinity - a.affinity).slice(0, 3).map(item => item.work)

    return {
      touched: touched.length,
      finished: finished.length,
      notes: selectNotes(state.notes).length,
      chats: state.chats.filter((item) => item.role === "user").length,
      genres: favorites,
      countries: share(countries),
      kinds: share(kinds),
      suggestions,
      sample: touched.length === 0,
      streak: state.streak.count,
      sparks: state.sparks,
    }
  }, [getProgress, state])

  return <section className="personal-page taste-page paper-surface">
    <div className="taste-body">
      <p className="story-eyebrow">Моя комната</p>
      <h1>Мой вкус</h1>
      <p className="story-subtitle">Здесь собраны истории, которые вы начали или уже закончили в этом браузере.</p>
      {!ready ? <p role="status">Собираем ваши истории…</p> : <>
        <dl className="taste-counts">{[
          ["Начато или завершено", stats.touched], ["Завершено", stats.finished],
          ["Заметки", stats.notes], ["Вопросы лису", stats.chats],
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {stats.sample ? <div className="taste-empty">
          <h2>С какой истории начнётся ваш портрет?</h2>
          <p>Откройте книгу, фильм или сериал и поставьте первую закладку. Здесь появятся ваши жанры, страны и форматы.</p>
          <Link className="copper-button" href="/catalog">Выбрать историю</Link>
        </div> : <>
          <div className="taste-charts">
            {([["Форматы", stats.kinds], ["Жанры", stats.genres], ["Страны", stats.countries]] as const)
              .map(([title, rows]) => rows.length > 0 && <section key={title}>
                <h2>{title}</h2>
                <ul>{rows.map(row => <li key={row.label}>
                  <span>{row.label}</span><b>{row.percent}%</b>
                  <div aria-hidden><i style={{ width: `${row.percent}%` }} /></div>
                </li>)}</ul>
              </section>)}
          </div>
          {stats.suggestions.length > 0 && <section>
            <h2>На следующую закладку</h2>
            <p>Сначала показываем близкие вам жанры и форматы.</p>
            <div className="taste-next">{stats.suggestions.map(work => <Link key={work.id} href={`/work/${work.id}`}>
              <BookCover compact title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} />
              <span><small>{kindName[work.kind]}</small>{work.title}</span>
            </Link>)}</div>
          </section>}
        </>}
        <div className="taste-footer">
          <span>Дней подряд · {stats.streak}</span><span>Искры · {stats.sparks}</span>
          <Link href="/games">Шесть слов дня →</Link>
          <button type="button" onClick={() => resetDialog.current?.showModal()}>Сбросить данные в этом браузере</button>
        </div>
        <dialog className="taste-reset" ref={resetDialog} aria-labelledby="reset-heading" aria-describedby="reset-body">
          <h2 id="reset-heading">Удалить местные записи?</h2>
          <p id="reset-body">Будут удалены закладки, заметки, письма, переписка и статистика в этом браузере. Отменить это действие нельзя.</p>
          <form method="dialog">
            <button type="submit">Оставить всё</button>
            <button type="button" onClick={() => { resetDialog.current?.close(); resetAll() }}>Удалить данные</button>
          </form>
        </dialog>
      </>}
    </div>
  </section>
}
