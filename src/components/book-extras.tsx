"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useStore } from "@/lib/store"
import type { Book } from "@/lib/types"

export function CharactersPanel({
  book,
  chapterNumber,
}: {
  book: Book
  chapterNumber: number
}) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const unlocked = book.characters.filter(
    (character) => character.unlockedAtChapter <= chapterNumber
  )
  const lockedCount = book.characters.length - unlocked.length
  const active = unlocked.find((character) => character.id === activeId) ?? unlocked[0]

  return (
    <div className="space-y-4 rounded-[2rem] border border-white/10 bg-white/5 p-4 sm:p-6">
      <div>
        <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
          Актёрский состав
        </h3>
        <p className="text-sm text-[#d7cbb6]/75">
          Портреты и связи открываются по мере чтения. Скрыто ещё {lockedCount}.
        </p>
      </div>

      {chapterNumber < 1 ? (
        <p className="text-[#d7cbb6]">Начните первую главу — появятся первые лица.</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {unlocked.map((character) => (
              <button
                key={character.id}
                type="button"
                onClick={() => setActiveId(character.id)}
                className={`rounded-3xl border p-4 text-left transition ${
                  active?.id === character.id
                    ? "border-[#d4a05a] bg-[#d4a05a]/15"
                    : "border-white/10 bg-black/10 hover:bg-white/5"
                }`}
              >
                <p className="font-[family-name:var(--font-display)] text-xl text-[#f4efe4]">
                  {character.name}
                </p>
                <p className="text-sm text-[#d7cbb6]/75">{character.role}</p>
              </button>
            ))}
          </div>

          {active && (
            <div className="rounded-[1.5rem] bg-black/20 p-4">
              <p className="mb-3 text-sm text-[#d7cbb6]">
                Связи {active.name} до главы {chapterNumber}:
              </p>
              <ul className="space-y-2 text-[#f4efe4]">
                {active.links
                  .filter((link) =>
                    unlocked.some((character) => character.id === link.to)
                  )
                  .map((link) => {
                    const other = unlocked.find((character) => character.id === link.to)
                    return (
                      <li key={`${link.to}-${link.relation}`}>
                        {active.name} и {other?.name}: {link.relation}
                      </li>
                    )
                  })}
              </ul>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            {book.places
              .filter((place) => place.unlockedAtChapter <= chapterNumber)
              .map((place) => (
                <div
                  key={place.id}
                  className="rounded-3xl border border-white/10 bg-black/10 p-4"
                >
                  <p className="font-[family-name:var(--font-display)] text-lg text-[#f4efe4]">
                    {place.name}
                  </p>
                  <p className="mt-2 text-sm text-[#d7cbb6]/75">{place.note}</p>
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  )
}

export function NotesPanel({
  book,
  chapterNumber,
}: {
  book: Book
  chapterNumber: number
}) {
  const { state, addNote, addQuote, exportMarkdown } = useStore()
  const [note, setNote] = useState("")
  const [quote, setQuote] = useState("")
  const notes = useMemo(
    () => state.notes.filter((item) => item.bookId === book.id),
    [book.id, state.notes]
  )
  const quotes = useMemo(
    () => state.quotes.filter((item) => item.bookId === book.id),
    [book.id, state.quotes]
  )

  function download() {
    const markdown = exportMarkdown(book.id)
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `${book.id}-echo.md`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 rounded-[2rem] border border-white/10 bg-white/5 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
            Дневник книги
          </h3>
          <p className="text-sm text-[#d7cbb6]/75">
            Мысли и цитаты собираются в один конспект — его можно выгрузить.
          </p>
        </div>
        <Button
          variant="outline"
          className="border-white/15 bg-transparent text-[#f4efe4]"
          onClick={download}
        >
          Экспорт Markdown
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <Textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Короткая мысль по главе…"
            className="min-h-28 border-white/10 bg-black/20 text-[#f4efe4] placeholder:text-[#d7cbb6]/40"
          />
          <Button
            className="bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
            onClick={() => {
              addNote(book.id, Math.max(chapterNumber, 1), note)
              setNote("")
            }}
          >
            Сохранить заметку
          </Button>
        </div>
        <div className="space-y-3">
          <Textarea
            value={quote}
            onChange={(event) => setQuote(event.target.value)}
            placeholder="Цитата, которую не хотите потерять…"
            className="min-h-28 border-white/10 bg-black/20 text-[#f4efe4] placeholder:text-[#d7cbb6]/40"
          />
          <Button
            className="bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
            onClick={() => {
              addQuote(book.id, Math.max(chapterNumber, 1), quote)
              setQuote("")
            }}
          >
            Сохранить цитату
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <h4 className="text-sm uppercase tracking-[0.18em] text-[#d7cbb6]/70">
            Заметки
          </h4>
          {notes.length === 0 && (
            <p className="text-sm text-[#d7cbb6]/60">Пока пусто — это нормально.</p>
          )}
          {notes.map((item) => (
            <div key={item.id} className="rounded-3xl bg-black/20 p-4 text-[#f4efe4]">
              <p className="mb-1 text-xs text-[#d7cbb6]/70">гл. {item.chapterNumber}</p>
              <p className="text-sm leading-6">{item.text}</p>
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <h4 className="text-sm uppercase tracking-[0.18em] text-[#d7cbb6]/70">
            Цитаты
          </h4>
          {quotes.length === 0 && (
            <p className="text-sm text-[#d7cbb6]/60">Отметьте фразу, которая задела.</p>
          )}
          {quotes.map((item) => (
            <blockquote
              key={item.id}
              className="rounded-3xl border-l-4 border-[#d4a05a] bg-black/20 p-4 text-[#f4efe4]"
            >
              <p className="text-sm leading-6">«{item.text}»</p>
              <p className="mt-2 text-xs text-[#d7cbb6]/70">гл. {item.chapterNumber}</p>
            </blockquote>
          ))}
        </div>
      </div>
    </div>
  )
}
