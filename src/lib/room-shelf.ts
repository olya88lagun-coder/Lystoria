import { formatBookmark } from "./bookmark"
import { personalShelf } from "./personal-shelf"
import { atLastChapter, discussionHref } from "./reader-return"
import { readingProgress } from "./reading-progress"
import { storyHref } from "./story-links"
import type { AppState, WorkKind } from "./types"

export type ShelfStage = "active" | "planned" | "done"
export type ShelfFilter = { kind: WorkKind | "all"; stage: ShelfStage | "all"; query: string }

export function roomShelf(state: AppState) {
  // Keep the recent-activity order within each section. Do not write inferred statuses back.
  const rank = { active: 0, planned: 1, done: 2 }
  return personalShelf(state).map(work => {
    const saved = state.progress[work.id]
    const mark = saved?.bookmark
    const meter = mark && readingProgress(work.id, mark)
    const finale = saved?.status !== "want" && atLastChapter(work, saved)
    const started = !!mark && (mark.kind === "moment" ? !!mark.label.trim() : (meter?.current ?? 0) > 0)
    const stage: ShelfStage = finale || saved?.status === "finished" ? "done"
      : saved?.status === "in_progress" || (started && saved?.status !== "want") ? "active" : "planned"
    const position = stage === "done"
      ? (work.kind === "book" ? "Прочитано" : "Просмотрено")
      : stage === "planned" ? "В планах"
      : !started ? "В процессе"
      : mark.kind === "episode" ? `Сезон ${mark.season} · серия ${mark.episode}` : formatBookmark(mark)
    const percent = stage === "active" && started && meter?.total
      ? Math.min(meter.percent, meter.current < meter.total ? 99 : 100) : null
    const path = storyHref(work, saved)
    return {
      work, stage, position, percent, path, finale,
      letter: saved?.letter ? (finale ? "Письмо можно открыть" : "Письмо ждёт финала") : "",
      href: finale ? discussionHref(work) : path,
      action: finale ? "Обсудить финал" : stage === "active" && started ? "Продолжить с закладки"
        : stage === "done" ? "Вернуться к истории" : "Открыть историю",
    }
  }).sort((a, b) => rank[a.stage] - rank[b.stage])
}
export type ShelfItem = ReturnType<typeof roomShelf>[number]

function normalize(text: string) {
  return text.normalize("NFKC").toLocaleLowerCase("ru").replaceAll("ё", "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
}

export function filterShelf(items: ShelfItem[], { kind, stage, query }: ShelfFilter) {
  const words = normalize(query).split(" ").filter(Boolean)
  return items.filter(({ work, stage: status }) => {
    if (kind !== "all" && work.kind !== kind || stage !== "all" && status !== stage) return false
    const line = normalize(`${work.title} ${work.author ?? ""}`)
    return words.every(word => line.includes(word))
  })
}
