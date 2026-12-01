"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Heart } from "lucide-react"
import { BookCover } from "@/components/book-cover"
import { CharactersPanel, NotesPanel } from "@/components/book-extras"
import { CompanionChat } from "@/components/companion-chat"
import { Reader } from "@/components/reader"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import type { Book } from "@/lib/types"
import { cn } from "@/lib/utils"

const tabs = [
  { id: "read", label: "Читать" },
  { id: "chat", label: "Эхо" },
  { id: "cast", label: "Герои" },
  { id: "notes", label: "Дневник" },
] as const

export function BookWorkspace({ book }: { book: Book }) {
  const { getProgress, setStatus, setChapter, setRating, toggleLike } = useStore()
  const progress = getProgress(book.id)
  const chapterNumber = progress.chapterNumber || 1
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("read")

  const percent = useMemo(() => {
    if (!progress.chapterNumber) return 0
    return Math.round((progress.chapterNumber / book.chapters.length) * 100)
  }, [book.chapters.length, progress.chapterNumber])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-sm text-[#d7cbb6]/80 hover:text-[#f4efe4]">
          ← На полку
        </Link>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="border-white/15 bg-transparent text-[#f4efe4]"
            onClick={() => toggleLike(book.id)}
          >
            <Heart
              className={cn(
                "size-4",
                progress.liked ? "fill-[#d4a05a] text-[#d4a05a]" : ""
              )}
            />
            {progress.liked ? "В любимых" : "В любимое"}
          </Button>
          {progress.status !== "reading" && progress.status !== "finished" && (
            <Button
              className="bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
              onClick={() => {
                setStatus(book.id, "reading")
                setChapter(book.id, 1)
              }}
            >
              Начать читать
            </Button>
          )}
        </div>
      </div>

      <section className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <BookCover
          title={book.title}
          author={book.author}
          tone={book.coverTone}
          className="max-w-[240px]"
        />
        <div className="space-y-4">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-[#d4a05a]/90">
              {book.genre} · {book.year}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl text-[#f4efe4] sm:text-5xl">
              {book.title}
            </h1>
            <p className="mt-2 text-lg text-[#d7cbb6]">{book.author}</p>
          </div>
          <p className="max-w-2xl text-[#d7cbb6]/85">{book.synopsis}</p>
          <div className="flex flex-wrap items-center gap-3 text-sm text-[#d7cbb6]">
            <span className="rounded-full border border-white/10 px-3 py-1">
              прогресс {percent}%
            </span>
            <span className="rounded-full border border-white/10 px-3 py-1">
              закладка: гл. {progress.chapterNumber || "—"}
            </span>
            <label className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1">
              оценка
              <select
                className="bg-transparent text-[#f4efe4] outline-none"
                value={progress.rating ?? ""}
                onChange={(event) =>
                  setRating(
                    book.id,
                    event.target.value ? Number(event.target.value) : null
                  )
                }
              >
                <option value="">—</option>
                {Array.from({ length: 10 }, (_, index) => index + 1).map(
                  (value) => (
                    <option key={value} value={value} className="text-black">
                      {value}
                    </option>
                  )
                )}
              </select>
            </label>
          </div>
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

      {tab === "read" && (
        <Reader book={book} chapterNumber={chapterNumber} />
      )}
      {tab === "chat" && (
        <CompanionChat book={book} chapterNumber={progress.chapterNumber} />
      )}
      {tab === "cast" && (
        <CharactersPanel book={book} chapterNumber={progress.chapterNumber} />
      )}
      {tab === "notes" && (
        <NotesPanel book={book} chapterNumber={progress.chapterNumber} />
      )}
    </div>
  )
}
