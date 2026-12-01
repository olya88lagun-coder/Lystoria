"use client"

import Link from "next/link"
import { useState } from "react"
import { BookCover } from "@/components/book-cover"
import { WorkAtlas } from "@/components/work-atlas"
import { WorkBookmark } from "@/components/work-bookmark"
import { WorkCast } from "@/components/work-cast"
import { WorkCompanion } from "@/components/work-companion"
import { WorkConfusion } from "@/components/work-confusion"
import { WorkDiary } from "@/components/work-diary"
import { formatBookmark } from "@/lib/bookmark"
import { useStore } from "@/lib/store"
import type { Work } from "@/lib/types"
import { cn } from "@/lib/utils"

const tabs = [
  { id: "bookmark", label: "Закладка" },
  { id: "companion", label: "Собеседник" },
  { id: "confusion", label: "Путаница" },
  { id: "cast", label: "Герои" },
  { id: "atlas", label: "Атлас" },
  { id: "diary", label: "Дневник" },
] as const

export function WorkWorkspace({ work }: { work: Work }) {
  const { getProgress } = useStore()
  const progress = getProgress(work.id)
  const bookmark = progress.bookmark
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("bookmark")

  return (
    <div className="space-y-7">
      <Link
        href="/"
        className="inline-flex text-sm text-[#d7cbb6]/80 transition hover:text-[#f4efe4]"
      >
        ← На полку
      </Link>

      <section className="echo-panel relative overflow-hidden rounded-[2.2rem] border border-white/10 p-5 sm:p-7">
        <div aria-hidden className="echo-panel-sheen pointer-events-none absolute inset-0" />
        {work.hasWorld ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] opacity-25 sm:block"
            style={{
              backgroundImage:
                "url(/portraits/master-and-margarita/margarita.jpg)",
              backgroundSize: "cover",
              backgroundPosition: "center top",
              maskImage:
                "linear-gradient(90deg, transparent, black 35%, black 100%)",
              WebkitMaskImage:
                "linear-gradient(90deg, transparent, black 35%, black 100%)",
            }}
          />
        ) : null}
        <div className="relative z-[1] grid gap-6 lg:grid-cols-[180px_1fr] lg:items-end">
          <BookCover
            title={work.title}
            author={work.author}
            tone={work.coverTone ?? "from-[#1a3328] to-[#10241c]"}
            coverSrc={work.coverSrc}
            className="max-w-[180px]"
          />
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.22em] text-[#d4a05a]/90">
              {work.kind === "book"
                ? "Книга"
                : work.kind === "film"
                  ? "Фильм"
                  : "Сериал"}
              {work.genre ? ` · ${work.genre}` : ""}
              {work.year ? ` · ${work.year}` : ""}
              {work.hasWorld ? " · закрытый мир" : ""}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-4xl leading-tight text-[#f4efe4] sm:text-5xl">
              {work.title}
            </h1>
            {work.author && (
              <p className="text-lg text-[#d7cbb6]">{work.author}</p>
            )}
            {work.synopsis && (
              <p className="max-w-2xl text-[#d7cbb6]/85">{work.synopsis}</p>
            )}
            <span className="inline-block rounded-full border border-[#d4a05a]/25 bg-[#d4a05a]/10 px-3 py-1 text-sm text-[#f0d7a8]">
              закладка: {formatBookmark(bookmark)}
            </span>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2 rounded-[2rem] border border-white/10 bg-black/20 p-2 backdrop-blur-sm">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm transition",
              tab === item.id
                ? "bg-[#f4efe4] text-[#10241c] shadow-[0_8px_24px_rgba(244,239,228,0.12)]"
                : "text-[#d7cbb6] hover:bg-white/5 hover:text-[#f4efe4]"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "bookmark" && <WorkBookmark work={work} />}
      {tab === "companion" && (
        <WorkCompanion work={work} bookmark={bookmark} />
      )}
      {tab === "confusion" && (
        <WorkConfusion work={work} bookmark={bookmark} />
      )}
      {tab === "cast" && <WorkCast work={work} bookmark={bookmark} />}
      {tab === "atlas" && <WorkAtlas work={work} bookmark={bookmark} />}
      {tab === "diary" && <WorkDiary work={work} bookmark={bookmark} />}
    </div>
  )
}
