import type { Bookmark } from "@/lib/types"

export const shutterIslandFilmSections = [
  { id: "about", label: "О фильме" },
  { id: "world", label: "Мир фильма" },
  { id: "discuss", label: "Обсудить" },
  { id: "records", label: "Мои записи" },
] as const

export type ShutterIslandFilmSection = (typeof shutterIslandFilmSections)[number]["id"]

export function resolveShutterIslandFilmSection(tab?: string): ShutterIslandFilmSection {
  if (["world", "cast", "atlas", "artwork"].includes(tab ?? "")) return "world"
  if (["discuss", "companion", "confusion", "analysis", "quiz"].includes(tab ?? "")) return "discuss"
  if (["records", "diary", "dossier"].includes(tab ?? "")) return "records"
  return "about"
}

export function shutterIslandCompletedBookmark(): Bookmark {
  return { kind: "timecode", seconds: 138 * 60, label: "Фильм просмотрен" }
}

/** Runtime alone never grants permission to open the full-film analysis. */
export function canOpenShutterIslandAnalysis(bookmark: Bookmark): boolean {
  return (
    bookmark.kind === "timecode" &&
    bookmark.label === "Фильм просмотрен" &&
    bookmark.seconds >= 138 * 60
  )
}

export function isShutterIslandHeaderPath(parts: string[]): boolean {
  return parts[0] === "places" && parts[1] === "shutter-island" && parts[2] === "header.webp"
}

export function requiresShutterIslandFullView(parts: string[]): boolean {
  if (parts[1] !== "shutter-island") return false
  if (parts[0] === "portraits") return true
  return parts[0] === "places" && !isShutterIslandHeaderPath(parts)
}
