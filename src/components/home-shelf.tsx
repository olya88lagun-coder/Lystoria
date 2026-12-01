"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { BookCover } from "@/components/book-cover"
import { books } from "@/lib/books"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

const filters = [
  { id: "all", label: "Все" },
  { id: "reading", label: "Читаю" },
  { id: "want", label: "Хочу" },
  { id: "finished", label: "Дочитано" },
] as const

export function HomeShelf() {
  const { ready, getProgress, state } = useStore()
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all")

  const visible = useMemo(() => {
    return books.filter((book) => {
      const progress = getProgress(book.id)
      if (filter === "all") return true
      if (filter === "want") {
        return progress.status === "want" && progress.chapterNumber === 0
      }
      return progress.status === filter
    })
  }, [filter, getProgress])

  const readingNow = books.find((book) => getProgress(book.id).status === "reading")

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-black/20 px-6 py-10 sm:px-10">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\\'60\\' height=\\'60\\' viewBox=\\'0 0 60 60\\' xmlns=\\'http://www.w3.org/2000/svg\\'%3E%3Cg fill=\\'none\\' fill-rule=\\'evenodd\\'%3E%3Cg fill=\\'%23d4a05a\\' fill-opacity=\\'0.08\\'%3E%3Cpath d=\\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-60" />
        <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm uppercase tracking-[0.28em] text-[#d4a05a]">
              Эхо
            </p>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-5xl leading-[0.95] text-[#f4efe4] sm:text-6xl">
              Книга продолжает звучать после последней страницы
            </h1>
            <p className="mt-5 max-w-xl text-lg text-[#d7cbb6]/85">
              Личная полка без подписок: читалка, собеседник без спойлеров,
              слова дня и дневник мыслей. Всё остаётся у вас в браузере.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={readingNow ? `/book/${readingNow.id}` : `/book/${books[0].id}`}
                className="rounded-full bg-[#d4a05a] px-5 py-3 text-sm font-medium text-[#10241c] transition hover:bg-[#e0b36f]"
              >
                {readingNow ? "Продолжить чтение" : "Открыть первую книгу"}
              </Link>
              <Link
                href="/words"
                className="rounded-full border border-white/15 px-5 py-3 text-sm text-[#f4efe4] transition hover:bg-white/5"
              >
                10 слов утра
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-[#10241c]/70 p-5 text-[#d7cbb6]">
            <p className="text-xs uppercase tracking-[0.22em] text-[#d4a05a]/90">
              сегодня
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="font-[family-name:var(--font-display)] text-3xl text-[#f4efe4]">
                  {ready ? state.streak.count : "—"}
                </p>
                <p className="text-xs">серия дней</p>
              </div>
              <div>
                <p className="font-[family-name:var(--font-display)] text-3xl text-[#f4efe4]">
                  {ready ? state.sparks : "—"}
                </p>
                <p className="text-xs">искры</p>
              </div>
              <div>
                <p className="font-[family-name:var(--font-display)] text-3xl text-[#f4efe4]">
                  {ready
                    ? Object.values(state.progress).filter(
                        (item) => item.status === "finished"
                      ).length
                    : "—"}
                </p>
                <p className="text-xs">дочитано</p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-6">
              Для себя: без подписок, данные в браузере, экспорт дневника и
              локальный собеседник, если живой ИИ ещё не подключён.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#f4efe4]">
            Полка
          </h2>
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition",
                  filter === item.id
                    ? "bg-[#f4efe4] text-[#10241c]"
                    : "border border-white/10 text-[#d7cbb6] hover:bg-white/5"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((book, index) => {
            const progress = getProgress(book.id)
            return (
              <Link
                key={book.id}
                href={`/book/${book.id}`}
                className="group space-y-3 transition duration-500 hover:-translate-y-1"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <BookCover
                  title={book.title}
                  author={book.author}
                  tone={book.coverTone}
                />
                <div>
                  <p className="text-sm text-[#d7cbb6]/75">{book.atmosphere}</p>
                  <p className="mt-1 text-sm text-[#d4a05a]/90">
                    {progress.chapterNumber > 0
                      ? `Закладка · гл. ${progress.chapterNumber}`
                      : "Ещё не открыта"}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>

        {visible.length === 0 && (
          <p className="rounded-[2rem] border border-dashed border-white/15 p-8 text-[#d7cbb6]">
            В этом фильтре пока пусто. Откройте книгу с полки «Все» — и она
            появится здесь.
          </p>
        )}
      </section>
    </div>
  )
}
