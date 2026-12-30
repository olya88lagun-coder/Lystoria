import type { Work, WorkProgress } from "./types"
import { canOpenPrestigeAnalysis } from "./prestige-workspace"

export const kindName = { book: "Книга", film: "Фильм", series: "Сериал" } as const

// These editions have dedicated screens. Other books expose the path in their overview.
export const readingScreens = new Set([
  "hero-of-our-time",
  "war-and-peace",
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
  if (work.kind === "series") {
    return base + (mark.kind === "episode" && mark.episode > 0 ? "?tab=cast#watch-sections" : "#watch-progress")
  }
  if (filmWorkspace && progress?.status === "finished") {
    if (work.id === "the-prestige") {
      return base + (canOpenPrestigeAnalysis(mark) ? "?tab=world#watch-sections" : "#watch-progress")
    }
    return base + "#watch-sections"
  }
  if (filmWorkspace && (progress?.status === "in_progress" || (mark.kind === "timecode" && mark.seconds > 0))) return base + "#watch-progress"
  if (work.kind === "film" && !filmWorkspace && (progress?.status === "in_progress" ||
    (mark.kind === "timecode" && mark.seconds > 0))) return base + "?tab=bookmark#story-sections"
  return base
}

export function lessonHref(id: string) {
  return `/catalog/books/school/${id}`
}

export const crimeCharactersHref = "/catalog/books/crime-and-punishment/characters"
export const oneginCharactersHref = "/catalog/books/eugene-onegin/characters"
export const soulsCharactersHref = "/catalog/books/dead-souls/characters"
export const masterCharactersHref = "/catalog/books/master-and-margarita/characters"
export const heroCharactersHref = "/catalog/books/hero-of-our-time/characters"
export const warCharactersHref = "/catalog/books/war-and-peace/characters"
export const annaCharactersHref = "/catalog/books/anna-karenina/characters"

export function charactersHref(workId?: string) {
  if (workId === "master-and-margarita") return masterCharactersHref
  if (workId === "hero-of-our-time") return heroCharactersHref
  if (workId === "war-and-peace") return warCharactersHref
  if (workId === "anna-karenina") return annaCharactersHref
  if (workId === "crime-and-punishment") return crimeCharactersHref
  if (workId === "eugene-onegin") return oneginCharactersHref
  if (workId === "dead-souls") return soulsCharactersHref
}
