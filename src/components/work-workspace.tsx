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
    <div className="space-y-6">
      <Link href="/" className="text-sm text-[#d7cbb6]/80 hover:text-[#f4efe4]">
        ← На полку
      </Link>

      <section className="grid gap-6 lg:grid-cols-[200px_1fr]">
        <BookCover
          title={work.title}
          author={work.author}
          tone={work.coverTone ?? "from-[#1a3328] to-[#10241c]"}
          className="max-w-[200px]"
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
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#f4efe4] sm:text-5xl">
            {work.title}
          </h1>
          {work.author && (
            <p className="text-lg text-[#d7cbb6]">{work.author}</p>
          )}
          {work.synopsis && (
            <p className="max-w-2xl text-[#d7cbb6]/85">{work.synopsis}</p>
          )}
          <span className="inline-block rounded-full border border-white/10 px-3 py-1 text-sm text-[#d7cbb6]">
            закладка: {formatBookmark(bookmark)}
          </span>
        </div>
      </section>

      <div className="flex flex-wrap gap-2 rounded-[2rem] border border-white/10 bg-white/5 p-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm transition",
              tab === item.id
                ? "bg-[#f4efe4] text-[#10241c]"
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