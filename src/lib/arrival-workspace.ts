import type { Bookmark } from "@/lib/types"

export const arrivalFilmSections = [
  { id: "about", label: "О фильме" },
  { id: "world", label: "Мир фильма" },
  { id: "discuss", label: "Обсудить" },
  { id: "records", label: "Мои записи" },
] as const

export type ArrivalFilmSection = (typeof arrivalFilmSections)[number]["id"]

export function resolveArrivalFilmSection(tab?: string): ArrivalFilmSection {
  if (["world", "cast", "atlas", "artwork"].includes(tab ?? "")) return "world"
  if (["discuss", "companion", "confusion", "analysis", "quiz"].includes(tab ?? "")) return "discuss"
  if (["records", "diary", "dossier"].includes(tab ?? "")) return "records"
  return "about"
}

export function arrivalCompletedBookmark(): Bookmark {
  return { kind: "timecode", seconds: 116 * 60, label: "Фильм просмотрен" }
}

/** Runtime alone never grants permission to open the full-film analysis. */
export function canOpenArrivalAnalysis(bookmark: Bookmark): boolean {
  return bookmark.kind === "timecode" &&
    bookmark.label === "Фильм просмотрен" &&
    bookmark.seconds >= 116 * 60
}

export function isArrivalHeaderPath(parts: string[]): boolean {
  return parts[0] === "places" && parts[1] === "arrival" && parts[2] === "header.webp"
}

export function requiresArrivalFullView(parts: string[]): boolean {
  if (parts[1] !== "arrival") return false
  if (parts[0] === "portraits") return true
  return parts[0] === "places" && !isArrivalHeaderPath(parts)
}
