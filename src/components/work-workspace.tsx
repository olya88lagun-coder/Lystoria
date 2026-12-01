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
import { WorkDossier } from "@/components/work-dossier"
import { WorldAtmosphere } from "@/components/world-atmosphere"
import { formatBookmark } from "@/lib/bookmark"
import { useStore } from "@/lib/store"
import type { Work } from "@/lib/types"
import { cn } from "@/lib/utils"
import { getWorld } from "@/lib/worlds"

const tabs = [
  { id: "bookmark", label: "Закладка" },
  { id: "companion", label: "Собеседник" },
  { id: "confusion", label: "Разобраться" },
  { id: "cast", label: "Герои" },
  { id: "atlas", label: "Атлас" },
  { id: "diary", label: "Дневник" },
  { id: "dossier", label: "Досье" },
] as const

export function WorkWorkspace({ work }: { work: Work }) {
  const { getProgress } = useStore()
  const progress = getProgress(work.id)
  const bookmark = progress.bookmark
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("bookmark")
  const world = getWorld(work.id)

  return (
    <div className="relative z-10 space-y-5 pb-4">
      {world?.atmosphere ? (
        <WorldAtmosphere atmosphere={world.atmosphere} />
      ) : null}
      <Link
        href="/"
        className="inline-flex rounded-full border border-white/10 bg-black/35 px-3 py-1.5 text-sm text-[#f4efe4] backdrop-blur-sm transition hover:bg-black/50"
      >
        ← На полку
      </Link>

      <section className="echo-panel relative overflow-hidden rounded-[1.8rem] border border-white/10 p-4 sm:p-5">
        <div aria-hidden className="echo-panel-sheen pointer-events-none absolute inset-0" />
        <div className="relative z-[1] grid gap-4 sm:grid-cols-[112px_1fr] sm:items-center">
          <BookCover
            title={work.title}
            author={work.author}
            tone={work.coverTone ?? "from-[#1a3328] to-[#10241c]"}
            coverSrc={work.coverSrc}
            className="max-w-[112px]"
          />
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#d4a05a]/90">
              {work.kind === "book"
                ? "Книга"
                : work.kind === "film"
                  ? "Фильм"
                  : "Сериал"}
              {work.genre ? ` · ${work.genre}` : ""}
              {work.year ? ` · ${work.year}` : ""}
              {work.hasWorld ? " · закрытый мир" : ""}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-3xl leading-tight text-[#f4efe4] sm:text-4xl">
              {work.title}
            </h1>
            {work.author && (
              <p className="text-base text-[#d7cbb6]">{work.author}</p>
            )}
            {work.synopsis && (
              <p className="hidden max-w-2xl text-sm leading-relaxed text-[#d7cbb6]/85 md:block">
                {work.synopsis}
              </p>
            )}
            <span className="inline-block rounded-full border border-[#d4a05a]/25 bg-[#d4a05a]/10 px-3 py-1 text-sm text-[#f0d7a8]">
              закладка: {formatBookmark(bookmark)}
            </span>
          </div>
        </div>
      </section>

      <div className="sticky top-[4.25rem] z-30 -mx-1 flex flex-wrap gap-2 rounded-[1.6rem] border border-white/10 bg-[#07140f]/88 p-2 backdrop-blur-xl">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "rounded-full px-3.5 py-2 text-sm transition sm:px-4",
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
      {tab === "dossier" && <WorkDossier work={work} bookmark={bookmark} />}
    </div>
  )
}
