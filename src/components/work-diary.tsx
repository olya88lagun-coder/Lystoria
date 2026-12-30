"use client"

import { useState } from "react"
import { noteSaveError } from "@/lib/notes"
import { NotesList } from "./notes-list"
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
  showNotes = true,
}: {
  work: Work
  bookmark: Bookmark
  title?: string
  showNotes?: boolean
}) {
  const { addNote } = useStore()
  const { payload } = useWorkWorld()
  const [text, setText] = useState("")
  const [notice, setNotice] = useState("")

  const chapterHint =
    bookmark.kind === "chapter" && bookmark.index > 0
      ? payload?.chapterGuides?.find((g) => g.index === bookmark.index)?.hint
      : bookmark.kind === "episode" && bookmark.episode > 0
        ? payload?.episodeGuides?.find(
            (g) =>
              g.season === bookmark.season && g.episode === bookmark.episode
          )?.hint
        : undefined

  function save() {
    if (!text.trim()) return
    if (!addNote(work.id, bookmark, text, "diary")) return setNotice(noteSaveError)
    setText("")
    setNotice("Запись сохранена в этом браузере.")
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
          {work.id !== "east-of-eden" && (bookmark.kind === "episode" ? "Опора серии: " : "Опора главы: ")}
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
          aria-label="Новая мысль о произведении"
          value={text}
          onChange={(e) => { setText(e.target.value); setNotice("") }}
          placeholder="Мысль, цитата, ощущение от сцены…"
          className="min-h-28 border-white/10 bg-black/25 text-[#f4efe4] placeholder:text-[#d7cbb6]/40"
        />
        <Button
          type="button"
          className="diary-save-button rounded-full bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
          disabled={!text.trim()}
          onClick={save}
        >
          Сохранить запись
        </Button>
      </div>

      {notice && <p role="status" className="note-hint">{notice}</p>}
      <NotesList workId={work.id} active={showNotes}
        throughChapter={(work.id === "war-and-peace" || work.id === "hero-of-our-time") && bookmark.kind === "chapter" ? bookmark.index : undefined} />
    </EchoPanel>
  )
}
