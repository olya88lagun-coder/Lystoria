import type { Bookmark } from "./types"
import { getWork } from "./works"

export const chapters: Readonly<Record<string, number>> = {
  "anna-karenina": 239,
  "hero-of-our-time": 25,
  "war-and-peace": 361,
  "east-of-eden": 55,
  "master-and-margarita": 33,
  "little-prince": 27,
  "crime-and-punishment": 41,
  "dead-souls": 11,
  "nineteen-eighty-four": 25,
  "jane-eyre": 38,
  "harry-potter-book": 17,
  "pride-and-prejudice": 61,
  "flowers-for-algernon": 17,
  "eugene-onegin": 8,
  beartown: 50,
}
export const seasons: Readonly<Record<string, readonly number[]>> = {
  dark: [10, 8, 8],
  sherlock: [3, 3, 3, 3],
  friends: [24, 24, 25, 24],
  chernobyl: [5],
  severance: [9, 10],
  "true-detective": [8, 8],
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
    total = (getWork(workId)?.durationMinutes ?? 0) * 60
  }
  return {
    current,
    total,
    percent: total
      ? Math.min(100, Math.max(0, Math.round((current / total) * 100)))
      : 0,
  }
}
