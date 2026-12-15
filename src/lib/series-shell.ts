import { isUnlocked } from "@/lib/bookmark"
import type { Bookmark, UnderstandingCheck, World } from "@/lib/types"
import { chernobylAbout, chernobylSources } from "@/lib/chernobyl-content"

/** Fixed four-tab serial shell (Prestige-class), shared by every series. */
export const seriesShellSections = [
  { id: "about", label: "О сериале" },
  { id: "world", label: "Мир сериала" },
  { id: "discuss", label: "Обсудить" },
  { id: "records", label: "Мои записи" },
] as const

export type SeriesShellSection = (typeof seriesShellSections)[number]["id"]

export type SeriesProgressProfile = "closedMini" | "longRunning"

export type SeriesQuizGate = "endOfSeries" | "endOfSeason" | "off"

export type SeriesAboutModule = {
  eyebrow: string
  title: string
  lead: string
  idea?: { title: string; body: string }
  makingOf?: {
    title: string
    body?: string
    facts?: readonly { title: string; body: string }[]
  }
  watchFor?: readonly { title: string; body: string }[]
  still?: { imageSrc: string; caption: string; alt: string }
  atmosphere?: readonly { imageSrc: string; alt: string }[]
  /** Decorative episode chips under About (optional). */
  episodeChips?: readonly string[]
  sources?: readonly { label: string; url: string }[]
}

export type SeriesSeasonSpec = {
  season: number
  episodeCount: number
  title?: string
}

export type SeriesWorldAxis = { id: string; label: string }

export type SeriesBeatSheet = {
  season: number
  episode?: number
  title: string
  observations: string[]
  axisIds?: string[]
  discussHint?: string
}

export type SeriesShellConfig = {
  workId: string
  progressProfile: SeriesProgressProfile
  quizGate: SeriesQuizGate
  seasons: readonly SeriesSeasonSpec[]
  worldAxes: readonly SeriesWorldAxis[]
  about: SeriesAboutModule
  /** CSS hook on <article>, e.g. chernobyl-series */
  skinClass: string
  heroFallbackSrc?: string
  /** Copy for progress / gates */
  copy: {
    boundaryNote: string
    completedStatusLabel: string
    markCompletedLabel: string
    quizLockedTitle: string
    quizLockedBody: string
    worldAsideOpen: string
    worldAsideClosed: string
    heroLead: string
    sequencesLead: string
    sourcesDisclaimer: string
  }
  beatSheets?: readonly SeriesBeatSheet[]
}

export function resolveSeriesSection(tab?: string): SeriesShellSection {
  if (["world", "cast", "atlas", "artwork", "heroes"].includes(tab ?? "")) return "world"
  if (["discuss", "companion", "confusion", "analysis", "quiz", "explain"].includes(tab ?? "")) {
    return "discuss"
  }
  if (["records", "diary", "dossier", "notes"].includes(tab ?? "")) return "records"
  return "about"
}

export function seriesFinalSeason(shell: SeriesShellConfig): SeriesSeasonSpec {
  return shell.seasons[shell.seasons.length - 1]!
}

export function seriesEpisodeBookmark(
  shell: SeriesShellConfig,
  episode: number,
  season = 1
): Bookmark {
  const seasonSpec =
    shell.seasons.find((item) => item.season === season) ?? seriesFinalSeason(shell)
  const max = seasonSpec.episodeCount
  const safe = Math.min(max, Math.max(1, Math.floor(episode)))
  return {
    kind: "episode",
    season: seasonSpec.season,
    episode: safe,
    label: `S${String(seasonSpec.season).padStart(2, "0")}E${String(safe).padStart(2, "0")}`,
  }
}

/** Last episode of a given season (defaults to final season). */
export function seriesSeasonCompletedBookmark(
  shell: SeriesShellConfig,
  season?: number
): Bookmark {
  const target =
    season != null
      ? shell.seasons.find((item) => item.season === season) ?? seriesFinalSeason(shell)
      : seriesFinalSeason(shell)
  const base = seriesEpisodeBookmark(shell, target.episodeCount, target.season)
  if (shell.workId === "chernobyl" && target.season === 1) {
    return { ...base, label: "S01E05. Вічная пам'ять" }
  }
  return base
}

/** Convenience «мини-сериал / весь сериал просмотрен» — last episode of final season. */
export function seriesCompletedBookmark(shell: SeriesShellConfig): Bookmark {
  return seriesSeasonCompletedBookmark(shell)
}

export function seriesEpisodeFromBookmark(shell: SeriesShellConfig, bookmark: Bookmark): number {
  if (bookmark.kind !== "episode") return 0
  const target =
    shell.progressProfile === "closedMini"
      ? shell.seasons[0]
      : shell.seasons.find((item) => item.season === bookmark.season) ?? shell.seasons[0]
  if (!target || bookmark.season !== target.season) return 0
  return Math.min(target.episodeCount, Math.max(0, bookmark.episode))
}

export function hasSeriesEpisodeProgress(shell: SeriesShellConfig, bookmark: Bookmark): boolean {
  return seriesEpisodeFromBookmark(shell, bookmark) >= 1
}

export function canOpenSeriesQuiz(shell: SeriesShellConfig, bookmark: Bookmark): boolean {
  if (shell.quizGate === "off") return false
  if (bookmark.kind !== "episode") return false
  if (shell.quizGate === "endOfSeries") {
    const finale = seriesFinalSeason(shell)
    return bookmark.season === finale.season && bookmark.episode >= finale.episodeCount
  }
  // endOfSeason — quiz for the season encoded on the bookmark
  const season =
    shell.seasons.find((item) => item.season === bookmark.season) ?? seriesFinalSeason(shell)
  return bookmark.season === season.season && bookmark.episode >= season.episodeCount
}

export function seriesAxesPhrase(shell: SeriesShellConfig, separator = " / "): string {
  return shell.worldAxes.map((axis) => axis.label).join(separator)
}

/**
 * Pick the quiz set for the bookmark's season (long-running) or the legacy
 * single check. Earlier seasons do not spill into a later mid-season payload.
 */
export function selectSeriesUnderstandingCheck(
  world: Pick<World, "understandingCheck" | "understandingChecks">,
  bookmark: Bookmark
): UnderstandingCheck | undefined {
  if (world.understandingChecks?.length) {
    if (bookmark.kind !== "episode") return undefined
    const seasonal = world.understandingChecks.find((check) => check.season === bookmark.season)
    if (!seasonal) return undefined
    return isUnlocked(seasonal.unlockedAt, bookmark) ? seasonal : undefined
  }
  if (world.understandingCheck && isUnlocked(world.understandingCheck.unlockedAt, bookmark)) {
    return world.understandingCheck
  }
  return undefined
}

const chernobylShell: SeriesShellConfig = {
  workId: "chernobyl",
  progressProfile: "closedMini",
  quizGate: "endOfSeries",
  seasons: [{ season: 1, episodeCount: 5, title: "Мини-сериал" }],
  worldAxes: [
    { id: "plant", label: "АЭС" },
    { id: "pripyat", label: "Припять" },
    { id: "power", label: "Власть" },
  ],
  skinClass: "chernobyl-series",
  heroFallbackSrc: "/atmospheres/chernobyl.jpg",
  about: {
    eyebrow: chernobylAbout.eyebrow,
    title: chernobylAbout.title,
    lead: chernobylAbout.lead,
    idea: chernobylAbout.idea,
    makingOf: {
      title: chernobylAbout.makingOf.title,
      body: chernobylAbout.makingOf.body,
      facts: chernobylAbout.makingOf.facts,
    },
    watchFor: chernobylAbout.watchFor,
    still: chernobylAbout.still,
    atmosphere: chernobylAbout.atmosphere,
    episodeChips: [...chernobylAbout.episodes],
    sources: chernobylSources,
  },
  copy: {
    boundaryNote: "Граница — по сериям мини-сериала HBO, не поминутная защита от спойлеров.",
    completedStatusLabel: "Мини-сериал просмотрен",
    markCompletedLabel: "Отметить: мини-сериал просмотрен",
    quizLockedTitle: "Сначала досмотрите мини-сериал",
    quizLockedBody:
      "Шесть вопросов откроются после закладки на пятую серию или кнопки «мини-сериал просмотрен».",
    worldAsideOpen:
      "Герои, места по осям АЭС / Припять / власть, разборы и разговор — до сохранённой серии. Тест — после финала.",
    worldAsideClosed:
      "До первой серии здесь нет спойлеров финала. Отметьте прогресс и откройте мир при наличии доступа.",
    heroLead:
      "Смотрите сериал там, где вам удобно. Здесь — закладка по сериям, станция, Припять и власть, разборы с границей факт/драма и проверка понимания после финала.",
    sequencesLead: "Три упрощённых ориентира: АЭС, Припять и власть. Это не поминутная карта серии.",
    sourcesDisclaimer:
      "Основной источник — мини-сериал HBO/Sky «Chernobyl» (2019). Исторические события 1986 года не подменяются кадром сериала; ниже — материалы о создании и границах драматизации.",
  },
}

const shells: Record<string, SeriesShellConfig> = {
  chernobyl: chernobylShell,
}

export function getSeriesShell(workId: string): SeriesShellConfig | undefined {
  return shells[workId]
}

export function listSeriesShellWorkIds(): string[] {
  return Object.keys(shells)
}
