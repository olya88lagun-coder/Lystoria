import type { Bookmark, WorkProgress } from "./types"

export function filmTimeBookmark(hours: number, minutes: number): Bookmark | null {
  if (!Number.isInteger(hours) || !Number.isInteger(minutes) || hours < 0 || minutes < 0 || minutes > 59 || hours * 60 + minutes > 480) return null
  return { kind: "timecode", seconds: hours * 3600 + minutes * 60, label: `На ${hours} ч ${minutes} мин` }
}

export function filmViewingProgress(bookmark: Bookmark, watched: boolean, durationMinutes = 0): Pick<WorkProgress, "bookmark" | "status"> {
  const current = bookmark.kind === "timecode" ? bookmark.seconds : 0
  const seconds = watched ? Math.max(current, durationMinutes * 60) : current
  return {
    bookmark: { kind: "timecode", seconds, label: watched ? "Фильм просмотрен" : `На ${Math.floor(seconds / 3600)} ч ${Math.floor(seconds % 3600 / 60)} мин` },
    status: watched ? "finished" : "in_progress",
  }
}
