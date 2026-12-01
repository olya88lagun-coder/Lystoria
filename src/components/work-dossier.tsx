"use client"

import { Button } from "@/components/ui/button"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { formatBookmark } from "@/lib/bookmark"
import { useStore } from "@/lib/store"
import type { Bookmark, Work, WorkProgressStatus } from "@/lib/types"
import { getUnlockedWorld, getWorld } from "@/lib/worlds"

const STATUS_LABEL: Record<WorkProgressStatus, string> = {
  want: "В планах",
  in_progress: "В пути",
  finished: "Завершено",
}

function summarize(work: Work, bookmark: Bookmark): string {
  const world = getWorld(work.id)
  if (!world) {
    return "Тонкий слой: закладка и заметки есть, курируемого мира пока нет."
  }
  if (bookmark.kind === "chapter" && bookmark.index === 0) {
    return "Мир ещё закрыт — поставьте первую главу, и досье наполнится."
  }
  if (bookmark.kind === "episode" && bookmark.episode === 0) {
    return "Мир ещё закрыт — отметьте первую серию, и досье наполнится."
  }
  const unlocked = getUnlockedWorld(work.id, bookmark)
  const guide =
    bookmark.kind === "chapter"
      ? world.chapterGuides?.find((g) => g.index === bookmark.index)
      : bookmark.kind === "episode"
        ? world.episodeGuides?.find(
            (g) =>
              g.season === bookmark.season && g.episode === bookmark.episode
          )
        : undefined
  const bits = [
    `Открыто героев: ${unlocked.characters.length} из ${world.characters.length}.`,
    `Мест: ${unlocked.places.length} из ${world.places.length}.`,
    guide?.hint,
  ].filter(Boolean)
  return bits.join(" ")
}

export function WorkDossier({
  work,
  bookmark,
}: {
  work: Work
  bookmark: Bookmark
}) {
  const { state, getProgress, patchProgress } = useStore()
  const progress = getProgress(work.id)
  const notes = state.notes.filter((n) => n.workId === work.id)
  const chats = state.chats.filter(
    (c) => c.workId === work.id && c.role === "user"
  )
  const unlocked = getUnlockedWorld(work.id, bookmark)
  const status = progress.status ?? "want"

  return (
    <EchoPanel className="space-y-6">
      <EchoSectionTitle
        title="Досье"
        subtitle="Итог вашего пути по произведению — без спойлеров вперёд закладки."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Закладка", formatBookmark(bookmark)],
          ["Статус", STATUS_LABEL[status]],
          ["Заметки", String(notes.length)],
          ["Вопросы", String(chats.length)],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-[1.35rem] border border-white/10 bg-black/25 px-4 py-3"
          >
            <p className="text-xs uppercase tracking-[0.16em] text-[#d7cbb6]/55">
              {label}
            </p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-xl text-[#f4efe4]">
              {value}
            </p>
          </div>
        ))}
      </div>

      <p className="rounded-[1.35rem] border border-white/10 bg-black/20 px-4 py-4 text-sm leading-relaxed text-[#d7cbb6]">
        {summarize(work, bookmark)}
      </p>

      {work.hasWorld ? (
        <div className="rounded-[1.35rem] border border-white/10 bg-black/20 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.16em] text-[#d4a05a]/85">
            Открытый слой
          </p>
          <p className="mt-2 text-sm text-[#f4efe4]">
            Герои:{" "}
            {unlocked.characters.map((c) => c.name).join(", ") || "пока никто"}
          </p>
          {unlocked.confusionNodes[0] ? (
            <p className="mt-2 text-sm text-[#d7cbb6]/85">
              Узел путаницы: {unlocked.confusionNodes.at(-1)?.title}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-3">
        <p className="text-sm text-[#d7cbb6]">Статус пути</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(STATUS_LABEL) as WorkProgressStatus[]).map((key) => (
            <Button
              key={key}
              type="button"
              variant="outline"
              className={
                status === key
                  ? "rounded-full border-[#d4a05a]/50 bg-[#d4a05a]/15 text-[#f0d7a8]"
                  : "rounded-full border-white/15 bg-black/20 text-[#f4efe4] hover:bg-white/10"
              }
              onClick={() => patchProgress(work.id, { status: key })}
            >
              {STATUS_LABEL[key]}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm text-[#d7cbb6]">Оценка (по желанию)</p>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() =>
                patchProgress(work.id, {
                  rating: progress.rating === star ? null : star,
                })
              }
              className={
                (progress.rating ?? 0) >= star
                  ? "rounded-full border border-[#d4a05a]/45 bg-[#d4a05a]/20 px-3 py-1.5 text-sm text-[#f0d7a8]"
                  : "rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-[#d7cbb6] hover:border-white/25"
              }
            >
              {star}
            </button>
          ))}
        </div>
      </div>

      {notes[0] ? (
        <div className="rounded-[1.35rem] border border-white/10 bg-black/20 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.16em] text-[#d7cbb6]/55">
            Последняя запись
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#f4efe4]">
            {notes[0].text}
          </p>
        </div>
      ) : (
        <p className="text-sm text-[#d7cbb6]/70">
          В дневнике пока пусто — одна мысль уже сделает досье живым.
        </p>
      )}
    </EchoPanel>
  )
}
