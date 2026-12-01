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
  const { getProgress } = useStore()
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
  const featured = activeWork ?? works.find((w) => w.hasWorld) ?? works[0]

  return (
    <div className="space-y-12">
      <section className="relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 overflow-hidden border-y border-white/5">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(212,160,90,0.2),transparent_50%),radial-gradient(ellipse_at_80%_70%,rgba(26,74,62,0.45),transparent_55%),linear-gradient(180deg,#07140f_0%,#0c1c16_100%)]" />
          <div className="echo-grain absolute inset-0" />
          <div
            aria-hidden
            className="absolute inset-y-0 right-0 hidden w-[48%] lg:block"
            style={{
              backgroundImage: featured?.hasWorld
                ? "url(/portraits/master-and-margarita/woland.jpg)"
                : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center top",
              maskImage:
                "linear-gradient(90deg, transparent 0%, black 28%, black 100%)",
              WebkitMaskImage:
                "linear-gradient(90deg, transparent 0%, black 28%, black 100%)",
              opacity: 0.38,
            }}
          />
        </div>

        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="echo-hero-fade max-w-xl">
            <p className="font-[family-name:var(--font-display)] text-5xl leading-none text-[#d4a05a] sm:text-6xl">
              Эхо
            </p>
            <h1 className="mt-5 font-[family-name:var(--font-display)] text-4xl leading-[0.98] text-[#f4efe4] sm:text-5xl">
              Комната после впечатления
            </h1>
            <p className="mt-4 max-w-md text-base leading-7 text-[#d7cbb6]/88 sm:text-lg">
              Читаете и смотрите сами — здесь закладка, разговор без спойлеров и
              мир, который открывается по мере пути.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/work/${featured.id}`}
                className="rounded-full bg-[#d4a05a] px-5 py-3 text-sm font-medium text-[#10241c] shadow-[0_12px_40px_rgba(212,160,90,0.25)] transition hover:bg-[#e0b36f]"
              >
                {activeWork ? "Продолжить" : "Войти в мир"}
              </Link>
              <a
                href="#shelf"
                className="rounded-full border border-white/15 px-5 py-3 text-sm text-[#f4efe4] transition hover:bg-white/5"
              >
                К полке
              </a>
            </div>
          </div>

          <div className="echo-hero-fade-delay relative mx-auto hidden w-full max-w-md lg:block">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-[#d4a05a]/10 blur-2xl" />
            <BookCover
              title={featured.title}
              author={featured.author}
              tone={featured.coverTone ?? "from-[#1a3328] to-[#10241c]"}
              coverSrc={featured.coverSrc}
              className="relative rotate-2"
            />
          </div>
        </div>
      </section>

      <section id="shelf" className="space-y-5 scroll-mt-24">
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

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                className="group space-y-3"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <div className="relative">
                  <div className="echo-cover-lift">
                    <BookCover
                      title={work.title}
                      author={work.author}
                      tone={work.coverTone ?? "from-[#10241c] to-[#1a3328]"}
                      coverSrc={work.coverSrc}
                    />
                  </div>
                  {work.hasWorld ? (
                    <span className="absolute right-3 top-3 rounded-full border border-[#d4a05a]/40 bg-[#10241c]/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#f0d7a8] shadow-lg backdrop-blur-sm">
                      Закрытый мир
                    </span>
                  ) : null}
                </div>
                <div>
                  <p className="text-sm text-[#d7cbb6]/75">
                    {kindLabel[work.kind]}
                  </p>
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
