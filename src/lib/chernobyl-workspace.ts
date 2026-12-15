import type { Bookmark } from "@/lib/types"

export const chernobylSeriesSections = [
  { id: "about", label: "О сериале" },
  { id: "world", label: "Мир сериала" },
  { id: "discuss", label: "Обсудить" },
  { id: "records", label: "Мои записи" },
] as const

export type ChernobylSeriesSection = (typeof chernobylSeriesSections)[number]["id"]

export function resolveChernobylSeriesSection(tab?: string): ChernobylSeriesSection {
  if (["world", "cast", "atlas", "artwork", "heroes"].includes(tab ?? "")) return "world"
  if (["discuss", "companion", "confusion", "analysis", "quiz", "explain"].includes(tab ?? "")) {
    return "discuss"
  }
  if (["records", "diary", "dossier", "notes"].includes(tab ?? "")) return "records"
  return "about"
}

export function chernobylEpisodeBookmark(episode: number): Bookmark {
  const safe = Math.min(5, Math.max(1, Math.floor(episode)))
  return {
    kind: "episode",
    season: 1,
    episode: safe,
    label: `S01E${String(safe).padStart(2, "0")}`,
  }
}

/** UX «мини-сериал просмотрен» — ставит E05; unlock не требует особого label. */
export function chernobylCompletedBookmark(): Bookmark {
  return {
    kind: "episode",
    season: 1,
    episode: 5,
    label: "S01E05. Вічная пам'ять",
  }
}

export function hasChernobylEpisodeProgress(bookmark: Bookmark): boolean {
  return bookmark.kind === "episode" && bookmark.season === 1 && bookmark.episode >= 1
}

export function canOpenChernobylQuiz(bookmark: Bookmark): boolean {
  return bookmark.kind === "episode" && bookmark.season === 1 && bookmark.episode >= 5
}

export function chernobylEpisodeFromBookmark(bookmark: Bookmark): number {
  if (bookmark.kind === "episode" && bookmark.season === 1) {
    return Math.min(5, Math.max(0, bookmark.episode))
  }
  return 0
}
