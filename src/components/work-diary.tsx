"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { formatBookmark } from "@/lib/bookmark"
import { useStore } from "@/lib/store"
import type { Bookmark, Work } from "@/lib/types"
import { useWorkWorld } from "@/lib/work-world-context"

export function WorkDiary({
  work,
  bookmark,
  title = "Дневник",
}: {
  work: Work
  bookmark: Bookmark
  title?: string
}) {
  const { state, addNote } = useStore()
  const { payload } = useWorkWorld()
  const [text, setText] = useState("")

  const chapterHint =
    bookmark.kind === "chapter" && bookmark.index > 0
      ? payload?.chapterGuides?.find((g) => g.index === bookmark.index)?.hint
      : bookmark.kind === "episode" && bookmark.episode > 0
        ? payload?.episodeGuides?.find(
            (g) =>
              g.season === bookmark.season && g.episode === bookmark.episode
          )?.hint
        : undefined

  const notes = useMemo(
    () =>
      state.notes
        .filter((n) => n.workId === work.id)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [state.notes, work.id]
  )

  function save() {
    if (!text.trim()) return
    addNote(work.id, bookmark, text)
    setText("")
  }

  function usePrompt(prompt: string) {
    setText((prev) => (prev.trim() ? prev : prompt))
  }

  return (
    <EchoPanel className="space-y-5">
      <EchoSectionTitle
        title={title}
        subtitle={`Новые записи привязываются к закладке ${formatBookmark(bookmark)}.`}
      />

      {chapterHint ? (
        <p className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm leading-relaxed text-[#d7cbb6]/85">
          {bookmark.kind === "episode" ? "Опора серии" : "Опора главы"}:{" "}
          {chapterHint}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {[
          "Что меня зацепило в этой сцене?",
          "Какую фразу хочу запомнить?",
          "Где я ещё путаюсь?",
        ].map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => usePrompt(prompt)}
            className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-left text-xs text-[#f4efe4] transition hover:border-[#d4a05a]/35"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Мысль, цитата, ощущение от сцены…"
          className="min-h-28 border-white/10 bg-black/25 text-[#f4efe4] placeholder:text-[#d7cbb6]/40"
        />
        <Button
          type="button"
          className="rounded-full bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
          disabled={!text.trim()}
          onClick={save}
        >
          Сохранить запись
        </Button>
      </div>

      <ul className="space-y-3">
        {notes.map((note) => (
          <li
            key={note.id}
            className="rounded-2xl border border-white/10 bg-black/25 p-4"
          >
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#d7cbb6]/60">
              {formatBookmark(note.bookmark)} ·{" "}
              {new Date(note.createdAt).toLocaleString("ru-RU")}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#f4efe4]">
              {note.text}
            </p>
          </li>
        ))}
        {notes.length === 0 && (
          <p className="text-sm text-[#d7cbb6]/70">
            Пока пусто — возьмите подсказку выше или запишите ощущение от{" "}
            {bookmark.kind === "episode" ? "серии" : "главы"}.
          </p>
        )}
      </ul>
    </EchoPanel>
  )
}
