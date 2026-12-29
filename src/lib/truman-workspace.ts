import type { Bookmark } from "@/lib/types"

export function trumanCompletedBookmark(): Bookmark {
  return { kind: "timecode", seconds: 104 * 60, label: "Фильм просмотрен" }
}

export function canOpenTrumanAnalysis(bookmark: Bookmark) {
  return bookmark.kind === "timecode" && bookmark.label === "Фильм просмотрен" && bookmark.seconds >= 104 * 60
}

export function isTrumanHeaderPath(parts: string[]) {
  return parts.length === 3 && parts[0] === "places" && parts[1] === "truman-show" && parts[2] === "header.webp"
}

export function requiresTrumanFullView(parts: string[]) {
  return parts[1] === "truman-show" && (parts[0] === "portraits" || parts[0] === "places") && !isTrumanHeaderPath(parts)
}
