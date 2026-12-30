import { getBookWorkspace } from "./book-workspaces"
import type { Note } from "./types"
import { getWork } from "./works"
import { formatBookmark } from "./bookmark"

export const noteSaveError = "Не удалось сохранить запись. Скопируйте текст перед уходом со страницы."
export const lessonLabel = "К уроку · Глава 1"

export const lessonLabelFor = (id: string) => id === "hero-of-our-time" ? "К уроку · Предисловие" : lessonLabel

export function noteLabel(note: Note) {
  return note.origin === "lesson" ? lessonLabelFor(note.workId) : formatBookmark(note.bookmark)
}

const normalize = (text: string) => text.toLocaleLowerCase("ru").replaceAll("ё", "е").replace(/\s+/g, " ").trim()
export function selectNotes(notes: Note[], options: { workId?: string; query?: string; trash?: boolean } = {}) {
  const query = normalize(options.query ?? "")
  return notes.filter(note => Boolean(note.deletedAt) === Boolean(options.trash) &&
    (!options.workId || note.workId === options.workId) &&
    (!query || normalize([note.text, getWork(note.workId)?.title ?? "", noteLabel(note)].join(" ")).includes(query)))
    .sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt))
}
export function editNote(notes: Note[], id: string, text: string, now: string) {
  if (!text.trim()) return notes
  return notes.map(note => note.id === id && !note.deletedAt ? { ...note, text: text.trim(), updatedAt: now } : note)
}
export function trashNote(notes: Note[], id: string, now: string) {
  return notes.map(note => note.id === id && !note.deletedAt ? { ...note, deletedAt: now } : note)
}
export function restoreNote(notes: Note[], id: string) {
  return notes.map(note => note.id === id ? { ...note, deletedAt: undefined } : note)
}
export function noteHref(note: Note) {
  return `/work/${note.workId}?tab=${getBookWorkspace(note.workId) ? "records" : "diary"}#note-${encodeURIComponent(note.id)}`
}
