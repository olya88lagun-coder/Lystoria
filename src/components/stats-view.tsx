"use client"

import { useMemo } from "react"
import { books } from "@/lib/books"
import { useStore } from "@/lib/store"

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

export function StatsView() {
  const { state, ready, resetAll } = useStore()

  const stats = useMemo(() => {
    const touched = books.filter((book) => {
      const progress = state.progress[book.id]
      return progress && progress.chapterNumber > 0
    })
    const finished = touched.filter(
      (book) => state.progress[book.id]?.status === "finished"
    )
    const genres: Record<string, number> = {}
    const countries: Record<string, number> = {}
    const centuries: Record<string, number> = {}

    for (const book of touched.length ? touched : books) {
      genres[book.genre] = (genres[book.genre] ?? 0) + 1
      countries[book.country] = (countries[book.country] ?? 0) + 1
      centuries[`${book.century} век`] = (centuries[`${book.century} век`] ?? 0) + 1
    }

    const blanks = books.filter((book) => {
      const progress = state.progress[book.id]
      return !progress || progress.chapterNumber === 0
    })

    return {
      touched: touched.length,
      finished: finished.length,
      notes: state.notes.length,
      quotes: state.quotes.length,
      chats: state.chats.filter((item) => item.role === "user").length,
      genres: share(genres),
      countries: share(countries),
      centuries: share(centuries),
      blanks,
      sample: touched.length === 0,
    }
  }, [state])

  return (
    <div className="space-y-6">
      <section className="rounded-[2.5rem] border border-white/10 bg-black/20 px-6 py-8 sm:px-10">
        <p className="text-sm uppercase tracking-[0.28em] text-[#d4a05a]">
          Читательский вкус
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl text-[#f4efe4] sm:text-5xl">
          Посмотрите на свою полку под микроскопом
        </h1>
        <p className="mt-4 max-w-2xl text-[#d7cbb6]/85">
          Жанры, страны и века собираются из ваших закладок. Пока книг мало —
          Эхо показывает и потенциальный вкус по всей библиотеке.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Открыто", stats.touched],
          ["Дочитано", stats.finished],
          ["Заметки", stats.notes],
          ["Разговоры", stats.chats],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5"
          >
            <p className="text-sm text-[#d7cbb6]/75">{label}</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-4xl text-[#f4efe4]">
              {ready ? value : "—"}
            </p>
          </div>
        ))}
      </section>

      {stats.sample && (
        <p className="rounded-[1.5rem] border border-[#d4a05a]/30 bg-[#d4a05a]/10 px-4 py-3 text-sm text-[#f0d7a8]">
          Пока нет личной статистики — ниже образец по всей стартовой полке.
          Откройте любую книгу, и диаграммы станут вашими.
        </p>
      )}

      <section className="grid gap-4 lg:grid-cols-3">
        {[
          ["Жанры", stats.genres],
          ["Страны", stats.countries],
          ["Века", stats.centuries],
        ].map(([title, rows]) => (
          <div
            key={title as string}
            className="rounded-[2rem] border border-white/10 bg-white/5 p-5"
          >
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
              {title as string}
            </h2>
            <div className="mt-5 space-y-4">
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
          </div>
        ))}
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
        <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
          Белые пятна
        </h2>
        <p className="mt-2 text-sm text-[#d7cbb6]/75">
          Книги на полке, к которым вы ещё не притронулись.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {stats.blanks.map((book) => (
            <span
              key={book.id}
              className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-[#f4efe4]"
            >
              {book.title}
            </span>
          ))}
          {stats.blanks.length === 0 && (
            <p className="text-sm text-[#d7cbb6]">Белых пятен на стартовой полке больше нет.</p>
          )}
        </div>
      </section>

      <button
        type="button"
        onClick={resetAll}
        className="text-sm text-[#d7cbb6]/60 underline-offset-4 hover:text-[#f4efe4] hover:underline"
      >
        Сбросить локальные данные Эхо
      </button>
    </div>
  )
}
