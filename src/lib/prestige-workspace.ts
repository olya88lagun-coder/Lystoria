import type { Bookmark } from "@/lib/types"

export const prestigeFilmSections = [
  { id: "about", label: "О фильме" },
  { id: "world", label: "Мир фильма" },
  { id: "discuss", label: "Обсудить" },
  { id: "records", label: "Мои записи" },
] as const

export type PrestigeFilmSection = (typeof prestigeFilmSections)[number]["id"]

export const prestigeViews = {
  world: "Мир фильма",
  cast: "Герои и связи",
  timeline: "Хронология",
  atlas: "Места фильма",
} as const

export type PrestigeView = keyof typeof prestigeViews

export function prestigeView(tab?: string): PrestigeView {
  if (tab === "artwork" || tab === "atlas") return "atlas"
  if (tab === "cast" || tab === "timeline") return tab
  return "world"
}

export function resolvePrestigeFilmSection(tab?: string): PrestigeFilmSection {
  if ([...Object.keys(prestigeViews), "artwork"].includes(tab ?? "")) return "world"
  if (["discuss", "companion", "confusion", "analysis", "ending", "quiz"].includes(tab ?? "")) return "discuss"
  if (["records", "diary", "dossier"].includes(tab ?? "")) return "records"
  return "about"
}

export function prestigeCompletedBookmark(): Bookmark {
  return { kind: "timecode", seconds: 130 * 60, label: "Фильм просмотрен" }
}

/** Runtime alone never grants permission to open the full-film analysis. */
export function canOpenPrestigeAnalysis(bookmark: Bookmark): boolean {
  return bookmark.kind === "timecode" &&
    bookmark.label === "Фильм просмотрен" &&
    bookmark.seconds >= 130 * 60
}

export function isPrestigeHeaderPath(parts: string[]): boolean {
  return parts[0] === "places" && parts[1] === "the-prestige" && parts[2] === "header.webp"
}

export function requiresPrestigeFullView(parts: string[]): boolean {
  if (parts[1] !== "the-prestige") return false
  if (parts[0] === "portraits") return true
  return parts[0] === "places" && !isPrestigeHeaderPath(parts)
}
