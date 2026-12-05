import type { Bookmark } from "./types"

export const filmSections = [
  { id: "about", label: "О фильме" },
  { id: "world", label: "Мир фильма" },
  { id: "discuss", label: "Обсудить" },
  { id: "records", label: "Мои записи" },
] as const
export type FilmSection = typeof filmSections[number]["id"]

export function resolveFilmSection(tab?: string): FilmSection {
  if (tab === "cast" || tab === "atlas") return "world"
  if (tab === "companion" || tab === "confusion" || tab === "quiz") return "discuss"
  if (tab === "diary" || tab === "dossier") return "records"
  return filmSections.find(s => s.id === tab)?.id ?? "about"
}

/** Explicit editorial boundary; runtime alone is never a spoiler permission. */
export function canOpenInceptionAnalysis(bookmark: Bookmark): boolean {
  return bookmark.kind === "timecode" && bookmark.label === "Фильм просмотрен" && bookmark.seconds >= 148 * 60
}

export function inceptionCompletedBookmark(): Bookmark {
  return { kind: "timecode", seconds: 148 * 60, label: "Фильм просмотрен" }
}
