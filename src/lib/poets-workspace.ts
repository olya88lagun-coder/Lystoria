import type { Bookmark } from "@/lib/types"

export function poetsCompletedBookmark(): Bookmark {
  return { kind: "timecode", seconds: 129 * 60, label: "Фильм просмотрен" }
}

export function canOpenPoetsAnalysis(bookmark: Bookmark) {
  return bookmark.kind === "timecode" && bookmark.label === "Фильм просмотрен" && bookmark.seconds >= 129 * 60
}

export function isPoetsHeaderPath(parts: string[]) {
  return parts.length === 3 && parts[0] === "places" && parts[1] === "dead-poets-society" && parts[2] === "header.webp"
}

export function requiresPoetsFullView(parts: string[]) {
  return parts[1] === "dead-poets-society" && (parts[0] === "portraits" || parts[0] === "places") && !isPoetsHeaderPath(parts)
}
