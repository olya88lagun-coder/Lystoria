import { selectNotes } from "./notes"
import { atLastChapter } from "./reader-return"
import { chapters } from "./reading-progress"
import type { AppState, Note, Work, WorkProgress } from "./types"

export function roomMemories(notes: Note[], pinnedOnly = false) {
  const visible = selectNotes(notes)
  if (!pinnedOnly) return visible
  return visible.filter(note => note.souvenir)
    .sort((a, b) => b.souvenir!.placedAt.localeCompare(a.souvenir!.placedAt))
}

export function placeSouvenir(state: AppState, id: string, souvenir: Note["souvenir"]) {
  const target = state.notes.find(note => note.id === id && !note.deletedAt)
  if (!target) return
  // Keep the original entry and its date. Deleting/restoring the entry also hides/restores the object.
  return { ...state, notes: state.notes.map(note => note === target ? { ...note, souvenir } : note) }
}

export type LetterStage = "unavailable" | "unstarted" | "write" | "sealed" | "ready" | "finished"

export function letterStage(work: Work, progress?: WorkProgress): LetterStage {
  if (work.kind !== "book" || !chapters[work.id]) return "unavailable"
  const last = progress?.status !== "want" && atLastChapter(work, progress)
  if (progress?.letter) return last ? "ready" : "sealed"
  if (last) return "finished"
  return progress?.bookmark.kind === "chapter" && progress.bookmark.index > 0 && progress.status !== "want"
    ? "write" : "unstarted"
}

export type LetterAction = { type: "seal" | "reply"; text: string } | { type: "remove" }

export function changeLetter(state: AppState, work: Work, action: LetterAction): AppState | undefined {
  const progress = state.progress[work.id]
  const stage = letterStage(work, progress)
  if (!progress || stage === "unavailable") return
  let letter = progress.letter
  if (action.type === "remove") {
    if (!letter) return
    letter = undefined
  } else {
    const text = action.text.trim()
    if (!text || text.length > 1200) return
    if (action.type === "seal" && stage === "write" && progress.bookmark.kind === "chapter") {
      letter = { chapter: progress.bookmark.index, text }
    } else if (action.type === "reply" && stage === "ready" && letter) {
      letter = { ...letter, reply: text }
    } else return
  }
  return { ...state, progress: { ...state.progress, [work.id]: { ...progress, letter } } }
}
