import type { Work, WorkProgress } from "./types"

export const kindName = { book: "Книга", film: "Фильм", series: "Сериал" } as const

// These editions have dedicated screens. Other books expose the path in their overview.
export const readingScreens = new Set([
  "master-and-margarita", "eugene-onegin", "anna-karenina", "crime-and-punishment", "dead-souls",
])

export function storyHref(work: Work, progress?: WorkProgress) {
  const base = `/work/${work.id}`
  const mark = progress?.bookmark
  if (!mark || progress?.status === "want") return base
  if (work.kind === "book" && mark.kind === "chapter" && mark.index > 0) {
    return base + (readingScreens.has(work.id) ? "?tab=path" : "?tab=path#reading-position")
  }
  const filmWorkspace = work.kind === "film" && (work.hasWorld || ["interstellar", "inception"].includes(work.id))
  if (work.kind === "series" && ["severance", "true-detective", "chernobyl"].includes(work.id) && mark.kind === "episode" && mark.episode > 0) {
    return base + "?tab=cast#watch-sections"
  }
  if (filmWorkspace && progress?.status === "finished") {
    return base + "#watch-sections"
  }
  if (filmWorkspace && (progress?.status === "in_progress" || (mark.kind === "timecode" && mark.seconds > 0))) return base + "#watch-progress"
  if (work.kind !== "book" && !filmWorkspace && (progress?.status === "in_progress" ||
    (mark.kind === "timecode" && mark.seconds > 0) || (mark.kind === "episode" && mark.episode > 0))) {
    return base + "?tab=bookmark#story-sections"
  }
  return base
}
