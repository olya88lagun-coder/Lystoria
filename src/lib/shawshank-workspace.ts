import type { Bookmark } from "@/lib/types"

export function shawshankCompletedBookmark(): Bookmark {
  return { kind: "timecode", seconds: 142 * 60, label: "Фильм просмотрен" }
}

export function canOpenShawshankAnalysis(bookmark: Bookmark) {
  return bookmark.kind === "timecode" && bookmark.label === "Фильм просмотрен" && bookmark.seconds >= 142 * 60
}

export function isShawshankHeaderPath(parts: string[]) {
  return parts.length === 3 && parts[0] === "places" && parts[1] === "shawshank-redemption" && parts[2] === "header.webp"
}

export function requiresShawshankFullView(parts: string[]) {
  return parts[1] === "shawshank-redemption" && (parts[0] === "portraits" || parts[0] === "places") && !isShawshankHeaderPath(parts)
}
