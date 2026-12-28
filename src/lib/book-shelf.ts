import type { AppState, WorkProgressStatus } from "./types"

export function statusForChapter(index: number, total: number): WorkProgressStatus {
  if (index === 0) return "want"
  return index >= total ? "finished" : "in_progress"
}

// A plan with no reading activity can be added back from the catalog.
export function canRemovePlannedBook(state: AppState, workId: string) {
  const item = state.progress[workId]
  return item?.status === "want" &&
    item.bookmark.kind === "chapter" && item.bookmark.index === 0 &&
    !item.letter && item.rating == null && !item.liked &&
    !state.notes.some(note => note.workId === workId) &&
    !state.chats.some(chat => chat.workId === workId)
}

export function removePlannedBook(state: AppState, workId: string): AppState {
  if (!canRemovePlannedBook(state, workId)) return state
  const progress = { ...state.progress }
  delete progress[workId]
  return { ...state, progress }
}
