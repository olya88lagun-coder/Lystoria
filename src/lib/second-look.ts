import { canOpenHarryAnalysis } from "./harry-potter-workspace"
import { chapters } from "./reading-progress"
import type { Bookmark, WorkProgress } from "./types"

export const potterBook = "harry-potter-book"
export const potterFilm = "harry-potter-film"
export const meetingChapter = 6

export type Discovery = {
  where: string
  question: string
  detail: string
  reading: string
  film?: string
}

export function atFinalPage(id: string, mark?: Bookmark | null) {
  return Object.hasOwn(chapters, id) && mark?.kind === "chapter" && mark.index === chapters[id]
}

export function meetingRead(mark?: Bookmark | null) {
  return mark?.kind === "chapter" && Number.isInteger(mark.index)
    && mark.index >= meetingChapter && mark.index <= chapters[potterBook]
}

export function filmSeen(mark?: Bookmark | null) {
  return !!mark && mark.kind === "timecode" && Number.isFinite(mark.seconds) && canOpenHarryAnalysis(mark)
}

// A shelf flag by itself never opens the ending. A saved timecode alone isn't consent, either.
export function savedMark(id: string, progress?: WorkProgress) {
  if (!progress || progress.workId !== id || progress.status === "want") return
  if (id === potterFilm && progress.status !== "finished") return
  return progress.bookmark
}
