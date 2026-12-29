import type { AppState, WorkProgress } from "./types"
import { works } from "./works"

export function hasBookmark(progress: WorkProgress) {
  const bookmark = progress.bookmark
  switch (bookmark.kind) {
    case "chapter": return bookmark.index > 0
    case "episode": return bookmark.episode > 0
    case "timecode": return bookmark.seconds > 0
    case "moment": return bookmark.label.trim().length > 0
  }
}

export function shelfActivity(state: AppState) {
  const activity = new Map<string, string>()
  for (const [id, progress] of Object.entries(state.progress)) {
    activity.set(id, progress.lastActiveAt ?? "")
  }
  for (const item of [...state.notes.filter(note => !note.deletedAt), ...state.chats]) {
    if (item.createdAt > (activity.get(item.workId) ?? "")) activity.set(item.workId, item.createdAt)
  }
  return activity
}

/** Only actual local activity belongs on a personal shelf. */
export function personalShelf(state: AppState) {
  const activity = shelfActivity(state)
  return works.filter(work => activity.has(work.id)).sort((a, b) =>
    (activity.get(b.id) ?? "").localeCompare(activity.get(a.id) ?? "")
  )
}

export function resumeWork(state: AppState) {
  return personalShelf(state).find(work => {
    const progress = state.progress[work.id]
    return progress && progress.status !== "finished" && progress.status !== "want" &&
      (progress.status === "in_progress" || hasBookmark(progress))
  })
}
