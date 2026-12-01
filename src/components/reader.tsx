"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import type { Book } from "@/lib/types"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

export function Reader({
  book,
  chapterNumber,
}: {
  book: Book
  chapterNumber: number
}) {
  const { setChapter } = useStore()
  const chapter =
    book.chapters.find((item) => item.number === chapterNumber) ??
    book.chapters[0]
  const [fontSize, setFontSize] = useState(19)
  const [theme, setTheme] = useState<"paper" | "night" | "sepia">("paper")
  const [speedMode, setSpeedMode] = useState(false)
  const [wordIndex, setWordIndex] = useState(0)
  const [wpm, setWpm] = useState(220)

  const words = useMemo(
    () => chapter.text.split(/\s+/).filter(Boolean),
    [chapter.text]
  )

  useEffect(() => {
    setWordIndex(0)
  }, [chapter.id])

  useEffect(() => {
    if (!speedMode) return
    const delay = Math.max(120, Math.round(60_000 / wpm))
    const timer = window.setInterval(() => {
      setWordIndex((prev) => {
        if (prev >= words.length - 1) {
          window.clearInterval(timer)
          return prev
        }
        return prev + 1
      })
    }, delay)
    return () => window.clearInterval(timer)
  }, [speedMode, wpm, words.length, chapter.id])

  const themeClass =
    theme === "paper"
      ? "bg-[#f6efdf] text-[#1d1a14]"
      : theme === "sepia"
        ? "bg-[#e7d3a8] text-[#3b2a16]"
        : "bg-[#121212] text-[#e8e2d6]"

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-white/10 bg-white/5 p-3">
        <Button
          variant="outline"
          size="sm"
          className="border-white/15 bg-transparent text-[#f4efe4]"
          onClick={() => setFontSize((value) => Math.max(15, value - 1))}
        >
          A−
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="border-white/15 bg-transparent text-[#f4efe4]"
          onClick={() => setFontSize((value) => Math.min(28, value + 1))}
        >
          A+
        </Button>
        {(["paper", "sepia", "night"] as const).map((item) => (
          <Button
            key={item}
            variant={theme === item ? "default" : "outline"}
            size="sm"
            className={
              theme === item
                ? "bg-[#d4a05a] text-[#10241c]"
                : "border-white/15 bg-transparent text-[#f4efe4]"
            }
            onClick={() => setTheme(item)}
          >
            {item === "paper" ? "Бумага" : item === "sepia" ? "Сепия" : "Ночь"}
          </Button>
        ))}
        <Button
          variant={speedMode ? "default" : "outline"}
          size="sm"
          className={
            speedMode
              ? "bg-[#d4a05a] text-[#10241c]"
              : "border-white/15 bg-transparent text-[#f4efe4]"
          }
          onClick={() => setSpeedMode((value) => !value)}
        >
          {speedMode ? "Обычное чтение" : "Скорочтение"}
        </Button>
        {speedMode && (
          <label className="ml-auto flex items-center gap-2 text-sm text-[#d7cbb6]">
            {wpm} сл/мин
            <input
              type="range"
              min={140}
              max={420}
              value={wpm}
              onChange={(event) => setWpm(Number(event.target.value))}
            />
          </label>
        )}
      </div>

      <article
        className={cn(
          "overflow-hidden rounded-[2rem] border border-black/5 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.25)] sm:p-10",
          themeClass
        )}
      >
        <p className="mb-2 text-xs uppercase tracking-[0.24em] opacity-60">
          Глава {chapter.number}
        </p>
        <h2 className="mb-6 font-[family-name:var(--font-display)] text-3xl">
          {chapter.title}
        </h2>

        {speedMode ? (
          <div className="flex min-h-[280px] items-center justify-center">
            <p
              className="font-[family-name:var(--font-display)] tracking-wide"
              style={{ fontSize: fontSize + 18 }}
            >
              {words[wordIndex] ?? "·"}
            </p>
          </div>
        ) : (
          <div
            className="space-y-4 whitespace-pre-wrap font-[family-name:var(--font-reading)] leading-8"
            style={{ fontSize }}
          >
            {chapter.text}
          </div>
        )}
      </article>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          className="border-white/15 bg-transparent text-[#f4efe4]"
          disabled={chapter.number <= 1}
          onClick={() => setChapter(book.id, chapter.number - 1)}
        >
          Предыдущая
        </Button>
        <p className="text-sm text-[#d7cbb6]/80">
          {chapter.number} из {book.chapters.length}
        </p>
        <Button
          className="bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
          disabled={chapter.number >= book.chapters.length}
          onClick={() => setChapter(book.id, chapter.number + 1)}
        >
          Следующая глава
        </Button>
      </div>
    </div>
  )
}
