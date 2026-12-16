import { isUnlocked } from "@/lib/bookmark"
import type { Bookmark, Relation, UnderstandingCheck, World } from "@/lib/types"
import { chernobylAbout, chernobylSources } from "@/lib/chernobyl-content"
import { severanceAbout, severanceSources } from "@/lib/severance-content"
import { trueDetectiveAbout, trueDetectiveSources } from "@/lib/true-detective-content"

/** Fixed four-tab serial shell (Prestige-class), shared by every series. */
export const seriesShellSections = [
  { id: "about", label: "О сериале" },
  { id: "world", label: "Мир сериала" },
  { id: "discuss", label: "Обсудить" },
  { id: "records", label: "Мои записи" },
] as const

export type SeriesShellSection = (typeof seriesShellSections)[number]["id"]

export type SeriesProgressProfile = "closedMini" | "longRunning" | "anthology"

export type SeriesQuizGate = "endOfSeries" | "endOfSeason" | "off"

export type SeriesSeasonChapter = {
  season: number
  title: string
  lead: string
  images: readonly { imageSrc: string; alt: string; caption?: string }[]
  /** Season still for the About hero; falls back to the shell still. */
  still?: { imageSrc: string; alt: string; caption?: string }
  /** Cast and meta for this season. Anthologies must not share one mixed cast. */
  credits?: SeriesCredits
}

export type SeriesCredits = {
  years: string
  creator: string
  cast: readonly { actor: string; role: string }[]
}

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
  /** Per-season About chapters (long-running series). */
  seasons?: readonly SeriesSeasonChapter[]
  /** Right-rail facts: years, creator, cast. */
  credits?: SeriesCredits
  sources?: readonly { label: string; url: string }[]
}

export type SeriesSeasonSpec = {
  season: number
  episodeCount: number
  title?: string
  /** Calendar year of the season premiere (UI path / tabs). */
  year?: number
  /** Season CSS hook; falls back to the shell skin when omitted. */
  skinClass?: string
  /** Season world axes; falls back to the shell axes when omitted. */
  worldAxes?: readonly SeriesWorldAxis[]
  /** Season set-plan; falls back to the shell floor plan when omitted. */
  floorPlanSrc?: string
  /** Optional season hero still. No resolver yet; readers use the shell hero when this is absent. */
  heroFallbackSrc?: string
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
  /** Optional set-plan board for SeriesFloorMap (`/places/{id}/floor-plan…`). */
  floorPlanSrc?: string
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
    castHeading: string
    placesHeading: string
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

/** Long-running and anthology shells share multi-season UI; a closed mini does not. */
export function isMultiSeasonSeriesProfile(profile: SeriesProgressProfile): boolean {
  return profile === "longRunning" || profile === "anthology"
}

/** Season tabs, cast, and places apply only when a multi-season shell has more than one season. */
export function seriesSeasonScoped(shell: SeriesShellConfig): boolean {
  return isMultiSeasonSeriesProfile(shell.progressProfile) && shell.seasons.length > 1
}

/** Season row for `season`, or the final season when that number is not in the shell. */
export function resolveSeriesSeasonSpec(
  shell: SeriesShellConfig,
  season: number
): SeriesSeasonSpec {
  return shell.seasons.find((item) => item.season === season) ?? seriesFinalSeason(shell)
}

export function resolveSeriesSeasonSkinClass(shell: SeriesShellConfig, season: number): string {
  return resolveSeriesSeasonSpec(shell, season).skinClass ?? shell.skinClass
}

export function resolveSeriesSeasonWorldAxes(
  shell: SeriesShellConfig,
  season: number
): readonly SeriesWorldAxis[] {
  return resolveSeriesSeasonSpec(shell, season).worldAxes ?? shell.worldAxes
}

export function resolveSeriesSeasonFloorPlanSrc(
  shell: SeriesShellConfig,
  season: number
): string | undefined {
  return resolveSeriesSeasonSpec(shell, season).floorPlanSrc ?? shell.floorPlanSrc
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

/** Status line / option for finishing one season of a long-running series. */
export function seriesSeasonCompletedLabel(
  shell: SeriesShellConfig,
  season: number
): string {
  if (shell.progressProfile === "closedMini") {
    return shell.copy.completedStatusLabel
  }
  const spec = shell.seasons.find((item) => item.season === season)
  const title = spec?.title?.trim()
  if (title && !/^сезон\s+\d+/i.test(title)) {
    return `${title}: просмотрен`
  }
  return `Сезон ${season} просмотрен`
}

/** True when an unlock boundary belongs to a season (episode bookmarks only). */
export function isSeriesSeasonBoundary(unlockedAt: Bookmark, season: number): boolean {
  return unlockedAt.kind === "episode" && unlockedAt.season === season
}

/**
 * Relations visible on a season path.
 * Anthology seasons do not carry earlier bonds. Long-running seasons keep a bond
 * when it unlocks in this season, or earlier while both ends are still active.
 */
export function filterSeriesRelationsForSeason(
  profile: SeriesProgressProfile,
  relations: readonly Relation[],
  openCharacterIds: ReadonlySet<string>,
  season: number
): Relation[] {
  return relations.filter((relation) => {
    if (isSeriesSeasonBoundary(relation.unlockedAt, season)) return true
    if (profile === "anthology") return false
    return (
      relation.unlockedAt.kind === "episode" &&
      relation.unlockedAt.season < season &&
      openCharacterIds.has(relation.from) &&
      openCharacterIds.has(relation.to)
    )
  })
}

/**
 * Season-scoped cast/place visibility.
 * If `seasons` is set, the entry appears in those seasons (continuing cast/locations).
 * Otherwise it appears only in the unlock season (newcomers / new places).
 */
export function isActiveInSeriesSeason(
  unlockedAt: Bookmark,
  season: number,
  seasons?: number[]
): boolean {
  if (seasons && seasons.length > 0) return seasons.includes(season)
  return isSeriesSeasonBoundary(unlockedAt, season)
}

/**
 * Anthology seasons are separate stories. Guides and confusion for the active
 * path stay on that season; long-running and closed-mini lists are unchanged.
 * Unlock within the season still comes from `isUnlocked` before this filter.
 */
export function filterSeriesConfusionForSeason<T extends { unlockedAt: Bookmark }>(
  profile: SeriesProgressProfile,
  nodes: readonly T[],
  season: number
): T[] {
  if (profile !== "anthology") return [...nodes]
  return nodes.filter((node) => isSeriesSeasonBoundary(node.unlockedAt, season))
}

export function filterSeriesGuidesForSeason<T extends { season: number }>(
  profile: SeriesProgressProfile,
  guides: readonly T[],
  season: number
): T[] {
  if (profile !== "anthology") return [...guides]
  return guides.filter((guide) => guide.season === season)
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
  floorPlanSrc: "/places/chernobyl/floor-plan.jpg",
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
    credits: chernobylAbout.credits,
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
    castHeading: "Люди у станции, в городе и во власти",
    placesHeading: "Места по слоям катастрофы",
  },
}

const severanceShell: SeriesShellConfig = {
  workId: "severance",
  progressProfile: "longRunning",
  quizGate: "endOfSeason",
  seasons: [
    { season: 1, episodeCount: 9, title: "Сезон 1", year: 2022 },
    { season: 2, episodeCount: 10, title: "Сезон 2", year: 2025 },
  ],
  worldAxes: [
    { id: "office", label: "Этаж" },
    { id: "outside", label: "Снаружи" },
    { id: "company", label: "Компания" },
  ],
  skinClass: "severance-series",
  heroFallbackSrc: "/atmospheres/severance.jpg",
  floorPlanSrc: "/places/severance/floor-plan.jpg",
  about: {
    eyebrow: severanceAbout.eyebrow,
    title: severanceAbout.title,
    lead: severanceAbout.lead,
    idea: severanceAbout.idea,
    makingOf: {
      title: severanceAbout.makingOf.title,
      body: severanceAbout.makingOf.body,
      facts: severanceAbout.makingOf.facts,
    },
    watchFor: severanceAbout.watchFor,
    still: severanceAbout.still,
    atmosphere: severanceAbout.atmosphere,
    seasons: severanceAbout.seasons,
    credits: severanceAbout.credits,
    sources: severanceSources,
  },
  copy: {
    boundaryNote: "Граница — по сезонам и сериям Apple TV+ «Severance», не поминутная защита от спойлеров.",
    completedStatusLabel: "Сезон просмотрен",
    markCompletedLabel: "Отметить: сезон просмотрен",
    quizLockedTitle: "Сначала досмотрите сезон",
    quizLockedBody:
      "Вопросы сезона откроются после закладки на его финальную серию или кнопки «сезон просмотрен».",
    worldAsideOpen:
      "Герои, места по осям этаж / снаружи / компания, разборы и разговор — до сохранённой серии. Тест — после финала сезона.",
    worldAsideClosed:
      "До первой серии здесь нет спойлеров финалов. Отметьте прогресс и откройте мир при наличии доступа.",
    heroLead:
      "Смотрите сериал там, где вам удобно. Здесь — закладка по сезонам, этаж Lumon и жизнь снаружи, разборы с границей наблюдения и проверка понимания после финала сезона.",
    sequencesLead: "Три упрощённых ориентира: этаж, снаружи и компания. Это не поминутная карта серии.",
    sourcesDisclaimer:
      "Основной источник — сериал Apple TV+ «Severance» (с 2022). Ниже — официальные материалы о проекте; фанатские теории не подменяют кадр.",
    castHeading: "Люди этажа, снаружи и компании",
    placesHeading: "Места: этаж · снаружи · компания",
  },
}

const trueDetectiveShell: SeriesShellConfig = {
  workId: "true-detective",
  progressProfile: "anthology",
  quizGate: "endOfSeason",
  seasons: [
    {
      season: 1,
      episodeCount: 8,
      title: "Сезон 1",
      year: 2014,
      skinClass: "true-detective-s1",
      worldAxes: [
        { id: "coast", label: "Побережье" },
        { id: "case", label: "Дело" },
        { id: "time", label: "Время рассказа" },
      ],
      floorPlanSrc: "/places/true-detective/s1-map.jpg",
      heroFallbackSrc: "/atmospheres/true-detective-s1-hero.jpg",
    },
    {
      season: 2,
      episodeCount: 8,
      title: "Сезон 2",
      year: 2015,
      skinClass: "true-detective-s2",
      worldAxes: [
        { id: "city", label: "Город" },
        { id: "corridor", label: "Коридоры власти" },
        { id: "land", label: "Земля / сделка" },
      ],
      floorPlanSrc: "/places/true-detective/s2-map.jpg",
      heroFallbackSrc: "/atmospheres/true-detective-s2-hero.jpg",
    },
  ],
  worldAxes: [
    { id: "coast", label: "Побережье" },
    { id: "case", label: "Дело" },
    { id: "time", label: "Время рассказа" },
  ],
  skinClass: "true-detective-series",
  heroFallbackSrc: "/atmospheres/true-detective-s1-hero.jpg",
  floorPlanSrc: "/places/true-detective/s1-map.jpg",
  about: {
    eyebrow: trueDetectiveAbout.eyebrow,
    title: trueDetectiveAbout.title,
    lead: trueDetectiveAbout.lead,
    idea: trueDetectiveAbout.idea,
    makingOf: trueDetectiveAbout.makingOf,
    watchFor: trueDetectiveAbout.watchFor,
    still: trueDetectiveAbout.still,
    atmosphere: trueDetectiveAbout.atmosphere,
    seasons: trueDetectiveAbout.seasons,
    sources: trueDetectiveSources,
  },
  copy: {
    boundaryNote:
      "Граница — по сезонам и сериям HBO «True Detective» («Настоящий детектив»), не поминутная защита от спойлеров.",
    completedStatusLabel: "Сезон просмотрен",
    markCompletedLabel: "Отметить: сезон просмотрен",
    quizLockedTitle: "Сначала досмотрите сезон",
    quizLockedBody:
      "Вопросы сезона откроются после закладки на его восьмую серию или кнопки «сезон просмотрен».",
    worldAsideOpen:
      "Герои и места этого сезона, разборы и разговор — до сохранённой серии. Тест — после финала сезона. Соседний сезон — другая история.",
    worldAsideClosed:
      "До первой серии здесь нет спойлеров финалов. Отметьте прогресс и откройте мир при наличии доступа.",
    heroLead:
      "Смотрите сериал там, где вам удобно. Здесь — закладка по сезонам, побережье или город выбранной истории, разборы с границей наблюдения и проверка понимания после финала сезона.",
    sequencesLead:
      "Три оси выбранного сезона: побережье, дело и время рассказа — или город, коридоры власти и земля. Это не поминутная карта серии.",
    sourcesDisclaimer:
      "Основной источник — антология HBO «True Detective» (сезоны 1–2, 2014–2015). Ниже — официальные материалы о проекте; каждый сезон смотрите как отдельную историю.",
    castHeading: "Люди этого сезона",
    placesHeading: "Места выбранного сезона",
  },
}

const shells: Record<string, SeriesShellConfig> = {
  chernobyl: chernobylShell,
  severance: severanceShell,
  "true-detective": trueDetectiveShell,
}

export function getSeriesShell(workId: string): SeriesShellConfig | undefined {
  return shells[workId]
}

export function listSeriesShellWorkIds(): string[] {
  return Object.keys(shells)
}
