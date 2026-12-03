import type { Bookmark } from "./types"

const chapters: Record<string, number> = {
  "master-and-margarita": 32,
  "little-prince": 27,
  beartown: 24,
}
const seasons: Record<string, number[]> = {
  friends: [24, 24, 25, 24],
  chernobyl: [5],
}
const films: Record<string, number> = {
  "harry-potter-film": 152 * 60,
}

/** Public structural metadata; story guides remain on the server. */
export function readingProgress(workId: string, bookmark: Bookmark) {
  let current = 0
  let total = 0
  if (bookmark.kind === "chapter") {
    current = bookmark.index
    total = chapters[workId] ?? 0
  } else if (bookmark.kind === "episode") {
    const counts = seasons[workId] ?? []
    current =
      counts.slice(0, bookmark.season - 1).reduce((a, b) => a + b, 0) +
      bookmark.episode
    total = counts.reduce((a, b) => a + b, 0)
  } else if (bookmark.kind === "timecode") {
    current = bookmark.seconds
    total = films[workId] ?? 0
  }
  return {
    current,
    total,
    percent: total
      ? Math.min(100, Math.max(0, Math.round((current / total) * 100)))
      : 0,
  }
}
