/** @deprecated Prefer `@/lib/series-shell` — kept as thin Chernobyl-facing aliases. */
import type { Bookmark } from "@/lib/types"
import {
  canOpenSeriesQuiz,
  getSeriesShell,
  hasSeriesEpisodeProgress,
  resolveSeriesSection,
  seriesCompletedBookmark,
  seriesEpisodeBookmark,
  seriesEpisodeFromBookmark,
  seriesShellSections,
  type SeriesShellSection,
} from "@/lib/series-shell"

const shell = () => getSeriesShell("chernobyl")!

export const chernobylSeriesSections = seriesShellSections
export type ChernobylSeriesSection = SeriesShellSection

export function resolveChernobylSeriesSection(tab?: string): ChernobylSeriesSection {
  return resolveSeriesSection(tab)
}

export function chernobylEpisodeBookmark(episode: number): Bookmark {
  return seriesEpisodeBookmark(shell(), episode, 1)
}

export function chernobylCompletedBookmark(): Bookmark {
  return seriesCompletedBookmark(shell())
}

export function hasChernobylEpisodeProgress(bookmark: Bookmark): boolean {
  return hasSeriesEpisodeProgress(shell(), bookmark)
}

export function canOpenChernobylQuiz(bookmark: Bookmark): boolean {
  return canOpenSeriesQuiz(shell(), bookmark)
}

export function chernobylEpisodeFromBookmark(bookmark: Bookmark): number {
  return seriesEpisodeFromBookmark(shell(), bookmark)
}
