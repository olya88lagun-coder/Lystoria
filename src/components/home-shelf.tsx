"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { BookCover } from "@/components/book-cover"
import { formatBookmark } from "@/lib/bookmark"
import { useStore } from "@/lib/store"
import type { WorkKind } from "@/lib/types"
import { works } from "@/lib/works"
import { cn } from "@/lib/utils"

const filters = [
  { id: "all", label: "Всё" },
  { id: "book", label: "Книги" },
  { id: "film", label: "Фильмы" },
  { id: "series", label: "Сериалы" },
] as const

function bookmarkLabel(
  bookmark: ReturnType<ReturnType<typeof useStore>["getProgress"]>["bookmark"]
) {
  if (bookmark.kind === "chapter" && bookmark.index === 0) {
    return "Ещё не открыто"
  }
  return `Закладка · ${formatBookmark(bookmark)}`
}

export function HomeShelf() {
  const { ready, getProgress, state } = useStore()
  const [filter, setFilter] =
    useState<(typeof filters)[number]["id"]>("all")

  const visible = useMemo(() => {
    return works.filter((work) => {
      if (filter === "all") return true
      return work.kind === filter
    })
  }, [filter])

  const activeWork = works.find(
    (work) => getProgress(work.id).status === "in_progress"
  )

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
              Комната после книги, фильма или сериала
            </h1>
            <p className="mt-5 max-w-xl text-lg text-[#d7cbb6]/85">
              Читаете и смотрите сами — Эхо ждёт на закладке: собеседник без
              спойлеров, герои и атлас, дневник мыслей. Данные остаются у вас в
              браузере.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={
                  activeWork
                    ? `/work/${activeWork.id}`
                    : `/work/${works[0].id}`
                }
                className="rounded-full bg-[#d4a05a] px-5 py-3 text-sm font-medium text-[#10241c] transition hover:bg-[#e0b36f]"
              >
                {activeWork
                  ? "Открыть рабочее пространство"
                  : "Открыть первое произведение"}
              </Link>
              <Link
                href="/stats"
                className="rounded-full border border-white/15 px-5 py-3 text-sm text-[#f4efe4] transition hover:bg-white/5"
              >
                Читательский вкус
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
                <p className="text-xs">закончено</p>
              </div>
            </div>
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
          {visible.map((work, index) => {
            const progress = getProgress(work.id)
            const kindLabel: Record<WorkKind, string> = {
              book: "книга",
              film: "фильм",
              series: "сериал",
            }
            return (
              <Link
                key={work.id}
                href={`/work/${work.id}`}
                className="group space-y-3 transition duration-500 hover:-translate-y-1"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <div className="relative">
                  <BookCover
                    title={work.title}
                    author={work.author}
                    tone={work.coverTone ?? "from-[#10241c] to-[#1a3328]"}
                  />
                  {work.hasWorld ? (
                    <span className="absolute right-3 top-3 rounded-full border border-[#d4a05a]/40 bg-[#10241c]/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#f0d7a8] shadow-lg backdrop-blur-sm">
                      Закрытый мир
                    </span>
                  ) : null}
                </div>
                <div>
                  <p className="text-sm text-[#d7cbb6]/75">{kindLabel[work.kind]}</p>
                  <p className="mt-1 text-sm text-[#d4a05a]/90">
                    {bookmarkLabel(progress.bookmark)}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}