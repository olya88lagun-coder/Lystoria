"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { formatBookmark } from "@/lib/bookmark"
import { closedWorldWorks, ritualForToday } from "@/lib/rituals"
import { useStore } from "@/lib/store"

export function RitualView() {
  const { getProgress, addNote, ready, state } = useStore()
  const [text, setText] = useState("")
  const [saved, setSaved] = useState(false)
  const closedWorks = useMemo(() => closedWorldWorks(), [])

  const card = useMemo(() => {
    const bookmarks = Object.fromEntries(
      closedWorks.map((work) => [work.id, getProgress(work.id).bookmark])
    )
    return ritualForToday(bookmarks)
  }, [getProgress, state.progress, closedWorks])

  function save() {
    if (!card || !text.trim()) return
    addNote(card.work.id, getProgress(card.work.id).bookmark, text.trim())
    setText("")
    setSaved(true)
  }

  return (
    <div className="space-y-5">
      <EchoPanel className="space-y-3">
        <p className="text-sm uppercase tracking-[0.22em] text-[#d4a05a]/90">
          Ритуал ума
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#f4efe4] sm:text-5xl">
          Один мотив на сегодня
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#d7cbb6]/85">
          Не упражнение на скорость — короткий жест внимания к уже открытому
          слою закрытого мира.
        </p>
      </EchoPanel>

      {!ready ? (
        <EchoPanel>
          <p className="text-sm text-[#d7cbb6]">Загружаем ваш путь…</p>
        </EchoPanel>
      ) : !card ? (
        <EchoPanel className="space-y-4">
          <EchoSectionTitle
            title="Пока рано"
            subtitle="Сдвиньте закладку в закрытом мире — мотив дня появится из уже открытого слоя."
          />
          <div className="flex flex-wrap gap-2">
            {closedWorks.map((work, index) => (
              <Link
                key={work.id}
                href={`/work/${work.id}`}
                className={
                  index === 0
                    ? "rounded-full bg-[#d4a05a] px-4 py-2 text-sm text-[#10241c]"
                    : "rounded-full border border-white/15 bg-black/25 px-4 py-2 text-sm text-[#f4efe4]"
                }
              >
                К «{work.title}»
              </Link>
            ))}
          </div>
        </EchoPanel>
      ) : (
        <EchoPanel className="space-y-5">
          <EchoSectionTitle
            title={card.motif.word}
            subtitle={`«${card.work.title}» · закладка ${formatBookmark(getProgress(card.work.id).bookmark)}`}
            aside={
              <Link
                href={`/work/${card.work.id}`}
                className="rounded-full border border-white/10 px-3 py-1 text-xs text-[#d7cbb6] hover:border-[#d4a05a]/35 hover:text-[#f4efe4]"
              >
                В произведение
              </Link>
            }
          />
          <p className="text-lg leading-relaxed text-[#f4efe4]">
            {card.motif.prompt}
          </p>
          <Textarea
            value={text}
            onChange={(e) => {
              setSaved(false)
              setText(e.target.value)
            }}
            placeholder="Короткий ответ себе…"
            className="min-h-28 border-white/10 bg-black/25 text-[#f4efe4] placeholder:text-[#d7cbb6]/40"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              className="rounded-full bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
              disabled={!text.trim()}
              onClick={save}
            >
              Сохранить в дневник
            </Button>
            {saved ? (
              <span className="text-sm text-[#d4a05a]/90">
                Запись ушла в дневник «{card.work.title}».
              </span>
            ) : null}
          </div>
        </EchoPanel>
      )}
    </div>
  )
}
