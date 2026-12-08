import type { Bookmark } from "@/lib/types"

export const stalkerFilmSections = [
  { id: "about", label: "О фильме" },
  { id: "world", label: "Мир фильма" },
  { id: "discuss", label: "Обсудить" },
  { id: "records", label: "Мои записи" },
] as const

export type StalkerFilmSection = (typeof stalkerFilmSections)[number]["id"]

export function resolveStalkerFilmSection(tab?: string): StalkerFilmSection {
  if (["world", "cast", "atlas", "artwork"].includes(tab ?? "")) return "world"
  if (["discuss", "companion", "confusion", "analysis", "quiz"].includes(tab ?? "")) return "discuss"
  if (["records", "diary", "dossier"].includes(tab ?? "")) return "records"
  return "about"
}

export function stalkerCompletedBookmark(): Bookmark {
  return { kind: "timecode", seconds: 163 * 60, label: "Фильм просмотрен" }
}

/** Runtime alone never grants permission to open the full-film analysis. */
export function canOpenStalkerAnalysis(bookmark: Bookmark): boolean {
  return (
    bookmark.kind === "timecode" &&
    bookmark.label === "Фильм просмотрен" &&
    bookmark.seconds >= 163 * 60
  )
}

export function isStalkerHeaderPath(parts: string[]): boolean {
  return parts[0] === "places" && parts[1] === "stalker" && parts[2] === "header.webp"
}

export function requiresStalkerFullView(parts: string[]): boolean {
  if (parts[1] !== "stalker") return false
  if (parts[0] === "portraits") return true
  return parts[0] === "places" && !isStalkerHeaderPath(parts)
}
