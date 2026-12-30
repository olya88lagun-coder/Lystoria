"use client"

import Link from "next/link"
import { WorkTrail } from "./work-shelf-button"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { BookCover } from "./book-cover"
import { WorkDiary } from "./work-diary"
import { WorkAiChat } from "./work-ai-chat"
import { useDiscussionDrawer } from "./discussion-drawer"
import { SeriesDiscussion } from "./series-discussion"
import { InceptionUnderstandingCheck } from "./inception-understanding-check"
import { useStore } from "@/lib/store"
import { useAccess } from "@/lib/access-context"
import { SignInButton } from "./auth-controls"
import { useWorkWorld } from "@/lib/work-world-context"
import { mediaUrl } from "@/lib/media-url"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import { formatBookmark } from "@/lib/bookmark"
import { resolveDiscussionTarget, type DiscussionTarget } from "@/lib/discussion-target"
import {
  canOpenSeriesQuiz,
  filterSeriesConfusionForSeason,
  filterSeriesGuidesForSeason,
  filterSeriesRelationsForSeason,
  getSeriesShell,
  hasSeriesEpisodeProgress,
  isActiveInSeriesSeason,
  isMultiSeasonSeriesProfile,
  isSeriesSeasonBoundary,
  resolveSeriesSeasonFloorPlanSrc,
  resolveSeriesSeasonSkinClass,
  resolveSeriesSeasonSpec,
  resolveSeriesSeasonWorldAxes,
  resolveSeriesSection,
  selectSeriesUnderstandingCheck,
  seriesCompletedBookmark,
  seriesEpisodeBookmark,
  seriesEpisodeFromBookmark,
  seriesSeasonCompletedBookmark,
  seriesSeasonCompletedLabel,
  seriesSeasonScoped,
  seriesShellSections,
  type SeriesShellSection,
} from "@/lib/series-shell"
import type { Bookmark, Work } from "@/lib/types"
import { IllustratedPlaceCard } from "./illustrated-place-card"
import { IllustratedCharacterCard } from "./illustrated-character-card"
import { SeriesEpisodePath } from "./series-episode-path"
import { SeriesSceneGuide } from "./series-scene-guide"
import { isUnlocked } from "@/lib/bookmark"
import { SeriesFloorMap } from "./series-floor-map"

type Mode = "companion" | "explain" | "quiz"

export function SeriesWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const resolvedShell = getSeriesShell(work.id)
  if (!resolvedShell) {
    throw new Error(`SeriesWorkspace requires a SeriesShellConfig for ${work.id}`)
  }
  const shell = resolvedShell
  const about = shell.about
  const { ready: storeReady, getProgress, patchProgress, addNote } = useStore()
  const { ready, payload, error, refresh } = useWorkWorld()
  const { canAccessDepth, syncError, guest, status: accessStatus, refresh: retryAccess } = useAccess()
  const bookmark = getProgress(work.id).bookmark
  const hasProgress = storeReady && hasSeriesEpisodeProgress(shell, bookmark)
  const quizOpen = storeReady && canOpenSeriesQuiz(shell, bookmark)
  const free = work.id === "dark" || work.id === "sherlock"
  const depth = free || canAccessDepth(work.id)
  const checkAccess = work.hasWorld && !depth && accessStatus !== "ok"
  const snapshot = ready && depth && hasProgress ? (free ? payload?.guideWorld : payload?.world) : null
  // While a shorter bookmark is syncing, never paint scenes from the previous payload.
  const stale = shell.episodeScenes && snapshot?.confusionNodes.some(n =>
    !isUnlocked(n.unlockedAt, bookmark) ||
    (shell.progressProfile === "anthology" && bookmark.kind === "episode" &&
      !isSeriesSeasonBoundary(n.unlockedAt, bookmark.season))
  )
  const world = stale ? null : snapshot
  /** Redacted locked nodes keep empty names — show only unlocked story content. */
  const openCharactersAll = world?.characters.filter((person) => person.name) ?? []
  const openPlacesAll = world?.places.filter((place) => place.name) ?? []
  const openTimelineAll = world?.timeline.filter((event) => event.label) ?? []
  const open = Boolean(world && openCharactersAll.length)
  const guides = shell.episodeScenes
    ? world?.episodeGuides ?? []
    : payload?.episodeGuides?.length ? payload.episodeGuides : payload?.world?.episodeGuides ?? []
  const [section, setSection] = useState(() => resolveSeriesSection(initialTab))
  const [worldView, setWorldView] = useState(["atlas", "artwork"].includes(initialTab ?? "") ? "places" : "cast")
  const openingSeason =
    bookmark.kind === "episode" && bookmark.season > 0
      ? bookmark.season
      : about.seasons?.[0]?.season ?? shell.seasons[0]?.season ?? 1
  const [aboutSeason, setAboutSeason] = useState(openingSeason)
  const [pathSeason, setPathSeason] = useState(openingSeason)
  const [pathEpisode, setPathEpisode] = useState<number | null>(null)
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null)
  const seasonScoped = seriesSeasonScoped(shell)
  const multiSeason = isMultiSeasonSeriesProfile(shell.progressProfile)
  const liveSeason = section === "about" ? aboutSeason : pathSeason
  const seasonSkinClass = resolveSeriesSeasonSkinClass(shell, liveSeason)
  const seasonAxes = resolveSeriesSeasonWorldAxes(shell, pathSeason)
  const seasonFloorPlanSrc = resolveSeriesSeasonFloorPlanSrc(shell, pathSeason)
  const seasonHeroFallback =
    resolveSeriesSeasonSpec(shell, liveSeason).heroFallbackSrc ?? shell.heroFallbackSrc
  const visibleGuides = filterSeriesGuidesForSeason(
    shell.progressProfile,
    guides,
    liveSeason
  )
  const seasonConfusion = shell.episodeScenes
    ? (world?.confusionNodes ?? []).filter(n => isSeriesSeasonBoundary(n.unlockedAt, pathSeason))
    : filterSeriesConfusionForSeason(shell.progressProfile, world?.confusionNodes ?? [], pathSeason)
  const atmosphereFrames =
    shell.progressProfile === "anthology"
      ? (about.atmosphere ?? []).filter(
          (frame) =>
            frame.imageSrc ===
            resolveSeriesSeasonSpec(shell, aboutSeason).heroFallbackSrc
        )
      : (about.atmosphere ?? [])
  const openCharacters = seasonScoped
    ? openCharactersAll.filter((person) =>
        isActiveInSeriesSeason(person.unlockedAt, pathSeason, person.seasons)
      )
    : openCharactersAll
  const openPlaces = seasonScoped
    ? openPlacesAll.filter((place) =>
        isActiveInSeriesSeason(place.unlockedAt, pathSeason, place.seasons)
      )
    : openPlacesAll
  const openTimeline = seasonScoped
    ? openTimelineAll.filter((event) => isSeriesSeasonBoundary(event.unlockedAt, pathSeason))
    : openTimelineAll
  const openCharacterIds = new Set(openCharacters.map((person) => person.id))
  const openRelations = seasonScoped
    ? filterSeriesRelationsForSeason(
        shell.progressProfile,
        world?.relations ?? [],
        openCharacterIds,
        pathSeason
      )
    : world?.relations ?? []
  const bookmarkSeasonLabel =
    bookmark.kind === "episode" && bookmark.season > 0
      ? seriesSeasonCompletedLabel(shell, bookmark.season)
      : shell.copy.completedStatusLabel
  const [mode, setMode] = useState<Mode>(
    initialTab === "quiz" ? "quiz" : ["analysis", "confusion"].includes(initialTab ?? "") ? "explain" : "companion"
  )
  const inPlace = work.id === "severance"
  const drawer = useDiscussionDrawer<DiscussionTarget>(inPlace ? work.id : undefined)
  useEffect(() => {
    if (drawer.request && (section !== "world" || !open || !resolveDiscussionTarget(world, bookmark, drawer.request))) {
      drawer.close()
    }
  }, [section, open, world, bookmark, drawer.request, drawer.close])
  const [target, setTarget] = useState<DiscussionTarget | null>(null)
  const [topicId, setTopicId] = useState(shell.episodeScenes ? "" : seasonConfusion[0]?.id ?? "")
  const [eventId, setEventId] = useState(world?.timeline[0]?.id ?? "")
  const [editing, setEditing] = useState(initialTab === "bookmark")
  const episodeNow = seriesEpisodeFromBookmark(shell, bookmark)
  const seasonNow =
    bookmark.kind === "episode" && bookmark.season > 0
      ? bookmark.season
      : shell.seasons[0]?.season ?? 1
  const viewingStatus = quizOpen ? "finished" : episodeNow > 0 ? "watching" : "new"
  const [draft, setDraft] = useState(viewingStatus)
  const [draftSeason, setDraftSeason] = useState(seasonNow)
  const [draftEpisode, setDraftEpisode] = useState(Math.max(1, episodeNow || 1))
  const seasonStatusLabel = seriesSeasonCompletedLabel(shell, draftSeason)
  const editorHydrated = useRef(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [notice, setNotice] = useState("")
  const progressButton = useRef<HTMLButtonElement>(null)
  const statusSelect = useRef<HTMLSelectElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const panel = useRef<HTMLElement>(null)
  const topic = seasonConfusion.find((node) => node.id === topicId) ??
    (shell.episodeScenes ? seasonConfusion.at(-1) : seasonConfusion[0])
  const subject = target && world ? resolveDiscussionTarget(world, bookmark, target) : null
  const selectedEvent = openTimeline.find((event) => event.id === eventId) ?? openTimeline[0]
  const layerLabels = {
    ...(world?.layerLabels ?? {}),
    ...Object.fromEntries(seasonAxes.map((axis) => [axis.id, axis.label])),
  }
  const draftSeasonSpec =
    shell.seasons.find((item) => item.season === draftSeason) ?? shell.seasons[0]!
  const maxEpisode = draftSeasonSpec.episodeCount
  const shortEpisodeLabel = free || work.id === "friends" || shell.progressProfile === "anthology"
  const selectedGuide = shortEpisodeLabel && editing && draft === "watching"
    ? guides.find(g => g.season === draftSeason && g.episode === draftEpisode && g.hint)
    : undefined
  const totalEpisodes = shell.seasons.reduce((sum, item) => sum + item.episodeCount, 0)
  const quizCheck =
    world && selectSeriesUnderstandingCheck(world, bookmark)
  const quizQuestions = quizCheck?.questions ?? world?.understandingCheck?.questions
  const seasonChapter =
    about.seasons?.find((chapter) => chapter.season === aboutSeason) ?? about.seasons?.[0]
  const aboutStill = seasonChapter?.still ?? about.still
  const aboutCredits = seasonChapter?.credits ?? about.credits

  useEffect(() => {
    setTarget(null)
    const nodes = filterSeriesConfusionForSeason(
      shell.progressProfile,
      world?.confusionNodes ?? [],
      pathSeason
    )
    setTopicId(shell.episodeScenes ? "" : nodes[0]?.id ?? "")
    setEventId(world?.timeline[0]?.id ?? "")
  }, [
    bookmark.kind,
    bookmark.kind === "episode" ? bookmark.season : 0,
    bookmark.kind === "episode" ? bookmark.episode : 0,
    pathSeason,
    shell.episodeScenes,
    shell.progressProfile,
    world?.confusionNodes,
    world?.timeline,
  ])

  useEffect(() => {
    if (editing) statusSelect.current?.focus()
  }, [editing])

  useEffect(() => {
    if (!storeReady || editorHydrated.current) return
    editorHydrated.current = true
    // A cold page first renders the blank bookmark, then loads local progress.
    // Restore both the overview and the cast once, without overriding manual season changes.
    setAboutSeason(seasonNow)
    setPathSeason(seasonNow)
    if (initialTab === "bookmark") {
      setDraft(viewingStatus)
      setDraftSeason(seasonNow)
      setDraftEpisode(Math.max(1, episodeNow || 1))
    }
  }, [storeReady, initialTab, viewingStatus, episodeNow, seasonNow])

  function selectSeason(season: number) {
    if (pathSeason !== season) {
      setPathEpisode(null)
      setSelectedPlaceId(null)
      setTarget(null)
    }
    setAboutSeason(season)
    setPathSeason(season)
  }

  function navigate(next: SeriesShellSection, view = worldView, nextMode: Mode = mode) {
    setSection(next)
    const url = new URL(window.location.href)
    url.hash = ""
    url.searchParams.set(
      "tab",
      next === "about"
        ? "guide"
        : next === "world"
          ? view === "places"
            ? "atlas"
            : "cast"
          : next === "discuss"
            ? nextMode === "explain"
              ? "confusion"
              : nextMode === "quiz"
                ? "quiz"
                : "companion"
            : "diary"
    )
    window.history.replaceState(null, "", url.toString())
  }

  function discuss(next: DiscussionTarget | null = null) {
    if (inPlace && next && section === "world") {
      drawer.open(next)
      return
    }
    setTarget(next)
    setMode("companion")
    navigate("discuss", worldView, "companion")
    requestAnimationFrame(() => {
      panel.current?.scrollIntoView({ block: "start" })
      panel.current?.focus({ preventScroll: true })
    })
  }

  function showMaterial(view: "cast" | "places", id: string) {
    setWorldView(view)
    navigate("world", view)
    requestAnimationFrame(() => {
      const element = document.getElementById(id)
      element?.scrollIntoView({ block: "start" })
      element?.focus({ preventScroll: true })
    })
  }

  function editProgress(preferredDraft?: "new" | "watching" | "finished") {
    setDraft(
      preferredDraft ?? (quizOpen ? "finished" : episodeNow > 0 ? "watching" : "new")
    )
    setDraftSeason(seasonNow)
    setDraftEpisode(Math.max(1, episodeNow || 1))
    setSaveError("")
    setEditing(true)
    requestAnimationFrame(() => statusSelect.current?.focus())
  }

  async function persistBookmark(
    next: Bookmark,
    status: "finished" | "want" | "in_progress"
  ) {
    if (saving || !storeReady || checkAccess || (guest && !depth)) return false
    setSaving(true)
    setSaveError("")
    try {
      const synced = await syncBookmarkToServer(work.id, next)
      if (!synced.ok) {
        setSaveError(synced.error)
        return false
      }
      if (shell.episodeScenes && synced.bookmark.kind === "episode") {
        selectSeason(synced.bookmark.season)
        setPathEpisode(null)
        setSelectedPlaceId(null)
        setTarget(null)
      }
      patchProgress(work.id, { bookmark: synced.bookmark, status })
      setEditing(false)
      setNotice("Просмотр сохранён.")
      progressButton.current?.focus()
      return true
    } finally {
      setSaving(false)
    }
  }

  async function saveProgress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (checkAccess || (guest && !depth)) return
    const bookmarkToSave: Bookmark =
      draft === "finished"
        ? multiSeason
          ? seriesSeasonCompletedBookmark(shell, draftSeason)
          : seriesCompletedBookmark(shell)
        : draft === "new"
          ? { kind: "episode", season: 1, episode: 0, label: "Ещё не смотрел(а)" }
          : seriesEpisodeBookmark(shell, draftEpisode, draftSeason)
    const finishedWholeSeries =
      !shell.partialSeries && draft === "finished" &&
      (shell.progressProfile === "closedMini" ||
        draftSeason === shell.seasons[shell.seasons.length - 1]?.season)
    await persistBookmark(
      bookmarkToSave,
      finishedWholeSeries ? "finished" : draft === "new" ? "want" : "in_progress"
    )
  }

  async function markMiniSeriesFinished() {
    const next =
      multiSeason
        ? seriesSeasonCompletedBookmark(shell, seasonNow)
        : seriesCompletedBookmark(shell)
    const wholeSeriesDone = !shell.partialSeries && (
      shell.progressProfile === "closedMini" ||
      (next.kind === "episode" &&
        next.season === shell.seasons[shell.seasons.length - 1]?.season))
    await persistBookmark(next, wholeSeriesDone ? "finished" : "in_progress")
  }

  const boundary =
    !storeReady || !ready ? (
      <p role="status">Открываем путеводитель…</p>
    ) : checkAccess ? null : error ? (
      <div role="alert">
        <p>{error}</p>
        <button className="master-secondary" onClick={() => void refresh()}>
          Повторить загрузку
        </button>
      </div>
    ) : !depth ? (
      <div className="film-boundary">
        <h2>Нужен доступ к миру</h2>
        <p>
          {hasProgress ? "Серия уже отмечена." : guest ? "Чтобы сохранить серию, войдите в профиль." : "Вы можете сохранить закладку в разделе «Мой просмотр»."}{" "}
          Чтобы узнать, доступны ли вам материалы сериала, откройте его карточку в каталоге.
        </p>
        <Link className="master-primary" href={`/catalog/series?q=${encodeURIComponent(work.title)}`}>
          Проверить доступ в каталоге
        </Link>
      </div>
    ) : !hasProgress ? (
      <div className="film-boundary series-progress-gate">
        <p className="film-eyebrow">Без спойлеров</p>
        <h2>На какой серии вы остановились?</h2>
        <p>
          Отметьте последнюю серию, которую посмотрели целиком. Мы покажем знакомых героев и места, а события следующих серий оставим в тайне.
        </p>
        <button className="master-primary" onClick={() => editProgress()}>
          Указать мой просмотр
        </button>
      </div>
    ) : (
      <div role="status">
        <p>Загружаем материалы…</p>
        <button className="master-secondary" onClick={() => void refresh()}>
          Обновить материалы
        </button>
      </div>
    )

  const showArt = !shell.episodeScenes || depth
  const heroSrc = !showArt ? work.coverSrc :
    resolveSeriesSeasonSpec(shell, liveSeason).heroFallbackSrc ??
    work.headerSrc ??
    work.coverSrc ??
    seasonHeroFallback
  const articleClassName = [
    "work-page master-book inception-film prestige-exemplar",
    // Reuse the long-running series layout. Each show supplies its own artwork.
    shell.workId === "friends" ? "severance-series" : "",
    shell.skinClass,
    shell.episodeScenes && depth && !free ? "has-scene-art" : "",
    seasonSkinClass !== shell.skinClass ? seasonSkinClass : "",
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <article className={articleClassName}>
      <header
        className="master-hero"
        style={{
          backgroundImage: `var(--series-hero-shade, linear-gradient(90deg,rgba(12,22,28,.94),rgba(12,22,28,.65) 55%,rgba(12,22,28,.2))),url("${mediaUrl(heroSrc)}")`,
        }}
      >
        <WorkTrail work={work} />
        <div className="master-hero-grid">
          <div className="master-cover">
            <BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact />
          </div>
          <div>
            <p className="master-author">
              {shell.progressProfile === "closedMini" ? "Мини-сериал" : "Сериал"}
              {work.author ? ` · ${work.author}` : ""}
            </p>
            <h1>{work.title}</h1>
            <p className="master-meta">
              {[
                work.year,
                multiSeason
                  ? shell.partialSeries ? `Сезоны 1–${shell.seasons.length} · ${totalEpisodes} серий` : `${shell.seasons.length} сезона · ${totalEpisodes} серий`
                  : `${totalEpisodes} ${totalEpisodes === 1 ? "серия" : "серий"}`,
                work.genre,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p className="master-lead">{resolveSeriesSeasonSpec(shell, liveSeason).heroLead ?? shell.copy.heroLead}</p>
            <div className="series-hero-actions">
              <button type="button" className="master-primary" onClick={() => {
                navigate(hasProgress && open ? "world" : "about")
                requestAnimationFrame(() => document.getElementById("watch-sections")?.scrollIntoView({ block: "start" }))
              }}>{hasProgress && open ? "Мир сериала" : "О сериале"}</button>
            </div>
          </div>
        </div>
      </header>

      <section id="watch-progress" className="master-progress film-viewing" aria-label="Мой просмотр">
        <div className="film-viewing-summary">
          <div>
            <strong>
              {!storeReady
                ? "Ищем закладку…"
                : quizOpen
                  ? bookmarkSeasonLabel
                  : hasProgress
                    ? shell.progressProfile === "anthology" && bookmark.kind === "episode"
                      ? `Смотрю · сезон ${bookmark.season} · серия ${bookmark.episode}`
                      : seasonScoped && bookmark.kind === "episode" && !/^Сезон \d+/i.test(formatBookmark(bookmark))
                      ? `Смотрю · сезон ${bookmark.season} · ${formatBookmark(bookmark)}`
                      : `Смотрю · ${formatBookmark(bookmark)}`
                    : "Ещё не смотрел(а)"}
            </strong>
            <p>{shell.copy.boundaryNote}</p>
          </div>
          <button
            ref={progressButton}
            className="master-secondary"
            aria-expanded={editing}
            aria-controls={`series-viewing-editor-${work.id}`}
            disabled={saving || !storeReady}
            onClick={() => editing ? setEditing(false) : editProgress()}
          >
            {editing ? "Свернуть" : hasProgress ? "Изменить просмотр" : "Указать просмотр"}
          </button>
        </div>
        {editing && (
          <form
            id={`series-viewing-editor-${work.id}`}
            className="film-progress-editor series-progress-editor"
            onSubmit={saveProgress}
          >
            {seasonScoped && (
              <fieldset className="series-progress-seasons">
                <legend>Какой сезон</legend>
                <div className="series-progress-season-tabs" role="group" aria-label="Сезон просмотра">
                  {shell.seasons.map((item) => (
                    <button
                      key={item.season}
                      type="button"
                      className="series-progress-season-tab"
                      aria-pressed={draftSeason === item.season}
                      disabled={saving}
                      onClick={() => {
                        setDraftSeason(item.season)
                        const nextMax = item.episodeCount
                        setDraftEpisode((prev) => Math.min(prev, nextMax))
                      }}
                    >
                      <span className="series-progress-season-name">
                        {item.title ?? `Сезон ${item.season}`}
                      </span>
                      {item.year ? (
                        <span className="series-progress-season-year">{item.year}</span>
                      ) : null}
                      <span className="series-progress-season-count">
                        {item.episodeCount}{" "}
                        {item.episodeCount === 1 ? "серия" : item.episodeCount < 5 ? "серии" : "серий"}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset className="series-progress-mode">
              <legend>Статус</legend>
              <div className="series-progress-mode-options" role="group" aria-label="Статус просмотра">
                {(
                  [
                    ["new", "Ещё не смотрел(а)", "С самого начала"],
                    ["watching", "Смотрю", "Выбрать серию"],
                    [
                      "finished",
                      seasonScoped ? `Сезон ${draftSeason} просмотрен` : shell.copy.completedStatusLabel,
                      seasonScoped ? "Финал выбранного сезона" : "Весь сериал",
                    ],
                  ] as const
                ).map(([value, title, hint]) => (
                  <button
                    key={value}
                    type="button"
                    className="series-progress-mode-card"
                    aria-pressed={draft === value}
                    disabled={saving}
                    onClick={() => {
                      setDraft(value)
                      requestAnimationFrame(() => statusSelect.current?.focus())
                    }}
                  >
                    <strong>{title}</strong>
                    <span>{hint}</span>
                  </button>
                ))}
              </div>
              {/* Keep a select in the DOM for focus restore / keyboard parity */}
              <label className="series-progress-mode-select">
                Мой просмотр
                <select
                  ref={statusSelect}
                  value={draft}
                  disabled={saving}
                  onChange={(event) =>
                    setDraft(event.target.value as "new" | "watching" | "finished")
                  }
                >
                  <option value="new">Ещё не смотрел(а)</option>
                  <option value="watching">Смотрю</option>
                  <option value="finished">{seasonStatusLabel}</option>
                </select>
              </label>
            </fieldset>

            {draft === "watching" && (
              <label className="series-progress-episode">
                Серия
                <select
                  value={draftEpisode}
                  disabled={saving}
                  onChange={(event) => setDraftEpisode(Number(event.target.value))}
                >
                  {Array.from({ length: maxEpisode }, (_, index) => index + 1).map((episode) => {
                    const guide = guides.find(
                      (item) => item.season === draftSeason && item.episode === episode
                    )
                    const fallback = seriesEpisodeBookmark(shell, episode, draftSeason).label
                    return (
                      <option key={episode} value={episode}>
                        {shortEpisodeLabel ? `Серия ${episode}` : guide?.label ?? fallback}
                      </option>
                    )
                  })}
                </select>
                {selectedGuide && <small>{selectedGuide.label}</small>}
              </label>
            )}

            <div className="series-progress-actions">
              {checkAccess ? <button type="button" className="master-primary" disabled={accessStatus === "loading"} onClick={() => void retryAccess()}>{accessStatus === "loading" ? "Проверяем доступ…" : "Проверить доступ снова"}</button> : guest && !depth ? <SignInButton className="master-primary">Войти, чтобы сохранить</SignInButton> : <button className="master-primary" disabled={saving}>
                {saving ? "Сохраняем…" : "Сохранить просмотр"}
              </button>}
              <button
                type="button"
                className="master-text-button"
                disabled={saving}
                onClick={() => {
                  setEditing(false)
                  progressButton.current?.focus()
                }}
              >
                Отмена
              </button>
            </div>
          </form>
        )}
        {saveError && (
          <p role="alert" className="film-save-error">
            {saveError}
          </p>
        )}
        {notice && (
          <p role="status" className="sr-only">
            {notice}
          </p>
        )}
      </section>

      <div className="master-body">
        <div
          id="watch-sections" className="master-tabs"
          role="tablist"
          aria-label="Разделы сериала"
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
            event.preventDefault()
            const current = seriesShellSections.findIndex((item) => item.id === section)
            const next =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? 3
                  : (current + (event.key === "ArrowRight" ? 1 : 3)) % 4
            navigate(seriesShellSections[next].id)
            tabs.current[next]?.focus()
          }}
        >
          {seriesShellSections.map((item, index) => (
            <button
              key={item.id}
              ref={(node) => {
                tabs.current[index] = node
              }}
              id={`series-tab-${work.id}-${item.id}`}
              role="tab"
              aria-selected={section === item.id}
              aria-controls={`series-panel-${work.id}-${item.id}`}
              tabIndex={section === item.id ? 0 : -1}
              onClick={() => navigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="master-sheet paper-surface">
          {syncError && <div role="status"><p>{syncError}</p>{checkAccess && !editing && <button className="master-secondary" onClick={() => void retryAccess()}>Проверить доступ снова</button>}</div>}
          <section
            ref={panel}
            id={`series-panel-${work.id}-${section}`}
            role="tabpanel"
            aria-labelledby={`series-tab-${work.id}-${section}`}
            tabIndex={-1}
          >
            {section === "about" && (
              <div className="series-about chernobyl-about">
                {showArt && aboutStill && (
                  <figure className="chernobyl-still">
                    <img
                      src={mediaUrl(aboutStill.imageSrc)}
                      alt={aboutStill.alt}
                      width={1600}
                      height={686}
                      loading="eager"
                      decoding="async"
                    />
                    <figcaption>{aboutStill.caption}</figcaption>
                  </figure>
                )}
                <div className="master-overview">
                  <div>
                    <p className="film-eyebrow">{about.eyebrow}</p>
                    <h2>{about.title}</h2>
                    <p>{about.lead}</p>
                    {!(about.seasons && about.seasons.length > 0) && (
                      <>
                        <h4 className="series-episode-path-heading">Серии</h4>
                        <SeriesEpisodePath
                          seasons={shell.seasons}
                          guides={visibleGuides}
                          bookmark={bookmark}
                          selectedSeason={shell.seasons[0]?.season ?? 1}
                          onSelectSeason={selectSeason}
                          variant="compact"
                          hideSeasonNav
                        />
                      </>
                    )}
                    {about.seasons && about.seasons.length > 0 && (
                      <div className="series-season-chapters">
                        <div className="master-subnav" aria-label="Сезоны сериала">
                          {about.seasons.map((chapter) => {
                            const year = shell.seasons.find((s) => s.season === chapter.season)?.year
                            return (
                              <button
                                key={chapter.season}
                                type="button"
                                aria-pressed={aboutSeason === chapter.season}
                                onClick={() => shell.progressProfile === "anthology" ? setAboutSeason(chapter.season) : selectSeason(chapter.season)}
                              >
                                {chapter.title}
                                {year ? ` · ${year}` : ""}
                              </button>
                            )
                          })}
                        </div>
                        {seasonChapter && (
                          <article className="series-season-chapter">
                            <h3>{seasonChapter.title}</h3>
                            <p>{seasonChapter.lead}</p>
                            {showArt && <div className="series-season-gallery">
                              {seasonChapter.images.map((frame) => (
                                <figure key={frame.imageSrc}>
                                  <img
                                    src={mediaUrl(frame.imageSrc)}
                                    alt={frame.alt}
                                    width={1400}
                                    height={900}
                                    loading="lazy"
                                    decoding="async"
                                  />
                                  {frame.caption && <figcaption>{frame.caption}</figcaption>}
                                </figure>
                              ))}
                            </div>}
                            <h4 className="series-episode-path-heading">Серии сезона</h4>
                            <SeriesEpisodePath
                              seasons={shell.seasons}
                              guides={visibleGuides}
                              bookmark={shell.progressProfile === "anthology" && seasonNow !== aboutSeason
                                ? { kind: "episode", season: aboutSeason, episode: 0, label: "" }
                                : bookmark}
                              selectedSeason={aboutSeason}
                              onSelectSeason={selectSeason}
                              variant="compact"
                              hideSeasonNav
                            />
                          </article>
                        )}
                      </div>
                    )}
                    {about.idea && (
                      <blockquote className="chernobyl-idea">
                        <strong>{about.idea.title}</strong>
                        <p>{about.idea.body}</p>
                      </blockquote>
                    )}
                    {about.makingOf && (
                      <div className="chernobyl-making">
                        <h3>{about.makingOf.title}</h3>
                        {about.makingOf.body && (
                          <p className="chernobyl-making-lead">{about.makingOf.body}</p>
                        )}
                        {about.makingOf.facts && about.makingOf.facts.length > 0 && (
                          <div className="chernobyl-facts">
                            {about.makingOf.facts.map((fact) => (
                              <article key={fact.title} className="chernobyl-fact">
                                <h4>{fact.title}</h4>
                                <p>{fact.body}</p>
                              </article>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    {about.watchFor && about.watchFor.length > 0 && (
                      <div className="chernobyl-watch">
                        <h3>За чем наблюдать</h3>
                        <ol className="chernobyl-watch-list">
                          {about.watchFor.map((item, index) => (
                            <li key={item.title}>
                              <span className="chernobyl-watch-num" aria-hidden="true">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <div>
                                <strong>{item.title}</strong>
                                <p>{item.body}</p>
                              </div>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                  <aside className="master-aside series-about-aside">
                    {aboutCredits && (
                      <div className="series-credits">
                        <h3>О сериале</h3>
                        <dl>
                          <div>
                            <dt>Годы</dt>
                            <dd>{aboutCredits.years}</dd>
                          </div>
                          <div>
                            <dt>{free || work.id === "friends" ? "Создатели" : "Создатель"}</dt>
                            <dd>{aboutCredits.creator}</dd>
                          </div>
                          <div>
                            <dt>В ролях</dt>
                            <dd>
                              <ul className="series-credits-cast">
                                {aboutCredits.cast.slice(0, work.id === "friends" ? 6 : 5).map((person) => (
                                  <li key={`${person.actor}-${person.role}`}>
                                    <span className="series-credits-actor">{person.actor}</span>
                                    <span className="series-credits-role">{person.role}</span>
                                  </li>
                                ))}
                              </ul>
                            </dd>
                          </div>
                        </dl>
                      </div>
                    )}
                    <div className="series-about-aside-cta">
                      <h3>{open ? "После серии" : "Где вы остановились?"}</h3>
                      <p>{open ? shell.copy.worldAsideOpen : shell.copy.worldAsideClosed}</p>
                      <button
                        className="master-primary"
                        onClick={() => {
                          if (!open) return editProgress()
                          navigate("world")
                          requestAnimationFrame(() => panel.current?.scrollIntoView({ block: "start" }))
                        }}
                      >
                        {open ? "Серии и герои" : "Указать мой просмотр"}
                      </button>
                      <button className="master-text-button" onClick={() => navigate("records")}>
                        Записать впечатление
                      </button>
                    </div>
                  </aside>
                </div>
                {atmosphereFrames.length > 0 &&
                  (shell.progressProfile === "anthology" ||
                    !about.seasons ||
                    about.seasons.length === 0) && (
                  <div className="chernobyl-atmosphere">
                    <p className="film-eyebrow">Атмосфера мест</p>
                    <div className="chernobyl-atmosphere-strip">
                      {atmosphereFrames.map((frame) => (
                        <img
                          key={frame.imageSrc}
                          src={mediaUrl(frame.imageSrc)}
                          alt={frame.alt}
                          width={720}
                          height={540}
                          loading="lazy"
                          decoding="async"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {section === "world" &&
              (!open || !world ? (
                boundary
              ) : (
                <>
                  {shell.episodeScenes ? (
                    <SeriesSceneGuide
                      finalePrompt={shell.finalePrompts?.[pathSeason - 1]}
                      seasons={shell.seasons}
                      season={pathSeason}
                      episode={pathEpisode}
                      guides={visibleGuides}
                      events={openTimeline}
                      topics={seasonConfusion}
                      cast={openCharacters}
                      places={openPlaces}
                      quizAvailable={quizOpen && seasonNow === pathSeason && Boolean(quizQuestions?.length)}
                      onSeason={selectSeason}
                      hasMap={Boolean(seasonFloorPlanSrc)}
                      onEpisode={setPathEpisode}
                      onScene={id => discuss({ kind: "scene", id })}
                      onPerson={id => showMaterial("cast", `series-person-${id}`)}
                      onMap={id => {
                        setSelectedPlaceId(id)
                        showMaterial("places", seasonFloorPlanSrc ? "series-map" : `series-place-${work.id}-${id}`)
                      }}
                      onQuiz={() => {
                        setTarget(null)
                        setMode("quiz")
                        navigate("discuss", worldView, "quiz")
                        requestAnimationFrame(() => panel.current?.scrollIntoView({ block: "start" }))
                      }}
                      onDiary={() => {
                        navigate("records")
                        requestAnimationFrame(() => panel.current?.scrollIntoView({ block: "start" }))
                      }}
                      onProgress={() => {
                        editProgress()
                        setDraftSeason(pathSeason)
                        setDraft("watching")
                        setDraftEpisode(1)
                      }}
                    />
                  ) : (
                    <section className="series-world-path" aria-label="Путь по сезону">
                      <h2>Путь по сезону</h2>
                      <SeriesEpisodePath
                        seasons={shell.seasons}
                        guides={visibleGuides}
                        bookmark={bookmark}
                        selectedSeason={pathSeason}
                        onSelectSeason={selectSeason}
                        selectedEpisode={pathEpisode}
                        onSelectEpisode={(season, episode) => {
                          selectSeason(season)
                          setPathEpisode(episode)
                        }}
                        variant="full"
                      />
                    </section>
                  )}
                  <div className="master-subnav" aria-label="Материалы сериала">
                    <button
                      aria-pressed={worldView === "cast"}
                      onClick={() => {
                        setWorldView("cast")
                        navigate("world", "cast")
                      }}
                    >
                      Герои и связи
                    </button>
                    <button
                      aria-pressed={worldView === "places"}
                      onClick={() => {
                        setWorldView("places")
                        navigate("world", "places")
                      }}
                    >
                      Места и события
                    </button>
                  </div>
                  {worldView === "cast" ? (
                    <>
                      <h2>{shell.copy.castHeading}</h2>
                      <p className="film-section-lead">
                        {shell.episodeScenes
                          ? `Сезон ${pathSeason} · Нажмите на портрет, чтобы рассмотреть его поближе.`
                          : seasonScoped
                          ? `Сезон ${pathSeason} · открыто до ${formatBookmark(bookmark)}. Сезон меняется в «Пути по сезону».`
                          : `Ваша закладка — ${formatBookmark(bookmark)}. Выберите героя для беседы с лисом.`}
                      </p>
                      <div className="film-cast-grid">
                        {openCharacters.map((person) => (
                          <IllustratedCharacterCard
                            key={person.id}
                            anchorId={shell.episodeScenes ? `series-person-${person.id}` : undefined}
                            name={person.name}
                            role={person.role}
                            imageSrc={person.portrait?.imageSrc}
                            onDiscuss={() => discuss({ kind: "character", id: person.id })}
                          />
                        ))}
                      </div>
                      {openCharacters.length === 0 && (
                        <p role="status">Герои появятся, когда вы отметите первую серию этого сезона.</p>
                      )}
                      {openRelations.length > 0 && <h3 className="film-heading">Что связывает героев</h3>}
                      <ul className="film-relations">
                        {openRelations.map((relation, index) => (
                          <li key={index}>
                            <strong>
                              {openCharactersAll.find((person) => person.id === relation.from)?.name} и{" "}
                              {openCharactersAll.find((person) => person.id === relation.to)?.name}
                            </strong>
                            {shell.episodeScenes && <small> · {formatBookmark(relation.unlockedAt)}</small>}
                            <p>{relation.relation}</p>
                            <button
                              className="master-text-button"
                              onClick={() => discuss({ kind: "character", id: relation.from })}
                            >
                              Обсудить с лисом
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <>
                      <h2 id="series-map" tabIndex={-1}>{shell.copy.placesHeading}</h2>
                      {seasonScoped && (
                        <p className="film-section-lead">
                          Сезон {pathSeason} · знакомые места и события.
                        </p>
                      )}
                      {seasonFloorPlanSrc && (
                        <SeriesFloorMap
                          key={pathSeason}
                          title={shell.progressProfile === "anthology" ? (pathSeason === 1 ? "Луизиана" : "Южная Калифорния") : undefined}
                          lead={shell.episodeScenes ? "Выберите точку или название, чтобы рассмотреть место и обсудить его с лисом." : undefined}
                          boardSrc={seasonFloorPlanSrc}
                          places={openPlaces}
                          axes={seasonAxes}
                          axisLabels={layerLabels}
                          selectedId={selectedPlaceId}
                          onSelect={(id) => {
                            setSelectedPlaceId(id)
                            const linked = openTimeline.find((event) =>
                              event.placeIds?.includes(id)
                            )
                            if (linked) setEventId(linked.id)
                            requestAnimationFrame(() => {
                              document
                                .getElementById(`series-place-${work.id}-${id}`)
                                ?.scrollIntoView({ behavior: "smooth", block: "nearest" })
                            })
                          }}
                        />
                      )}
                      <div className="prestige-place-grid">
                        {openPlaces.map((place) => (
                          <div
                            key={place.id}
                            id={`series-place-${work.id}-${place.id}`}
                            className={
                              selectedPlaceId === place.id
                                ? "series-place-card is-selected"
                                : "series-place-card"
                            }
                          >
                            <IllustratedPlaceCard
                              name={place.name}
                              note={place.note}
                              imageSrc={place.imageSrc}
                              onDiscuss={() => {
                                setSelectedPlaceId(place.id)
                                discuss({ kind: "place", id: place.id })
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      <h2 className="film-heading">{shell.episodeScenes ? "Где разворачиваются события" : "События сериала"}</h2>
                      <p>
                        {!shell.episodeScenes && shell.copy.sequencesLead}
                        Выберите событие и перейдите к герою или месту.
                      </p>
                      <div className="prestige-sequences">
                        {seasonAxes.filter((axis) => openTimeline.some((event) => event.axis === axis.id)).map((axis) => (
                          <section key={axis.id}>
                            <h3>{layerLabels[axis.id] ?? axis.label}</h3>
                            <ol>
                              {openTimeline
                                .filter((event) => event.axis === axis.id)
                                .map((event) => (
                                  <li key={event.id}>
                                    <button
                                      className="master-secondary"
                                      aria-pressed={selectedEvent?.id === event.id}
                                      onClick={() => {
                                        setEventId(event.id)
                                        const placeId = event.placeIds?.[0]
                                        if (placeId) setSelectedPlaceId(placeId)
                                      }}
                                    >
                                      {event.label}
                                    </button>
                                  </li>
                                ))}
                            </ol>
                          </section>
                        ))}
                      </div>
                      {selectedEvent && (
                        <section className="prestige-event-detail" aria-live="polite">
                          <h3>{selectedEvent.label}</h3>
                          {shell.episodeScenes && selectedEvent.unlockedAt.kind === "episode" && (
                            <button type="button" className="master-secondary" onClick={() => {
                              if (selectedEvent.unlockedAt.kind !== "episode") return
                              setPathEpisode(selectedEvent.unlockedAt.episode)
                              showMaterial("places", "series-cases")
                            }}>К разбору · {formatBookmark(selectedEvent.unlockedAt)}</button>
                          )}
                          <div>
                            {selectedEvent.characterIds?.map((id) => (
                              <button
                                key={id}
                                className="master-text-button"
                                onClick={() => discuss({ kind: "character", id })}
                              >
                                Обсудить: {openCharacters.find((person) => person.id === id)?.name}
                              </button>
                            ))}
                          </div>
                          <div>
                            {selectedEvent.placeIds?.map((id) => (
                              <button
                                key={id}
                                className="master-text-button"
                                onClick={() => discuss({ kind: "place", id })}
                              >
                                Место: {openPlaces.find((place) => place.id === id)?.name}
                              </button>
                            ))}
                          </div>
                        </section>
                      )}
                    </>
                  )}
                </>
              ))}

            {section === "discuss" &&
              (!open || !world ? (
                boundary
              ) : (
                <>
                  <div className="master-subnav series-discuss-modes" aria-label="Как обсудить сериал">
                    {(
                      [
                        ["companion", "Поговорить"],
                        ["explain", "Объяснить сцену"],
                        ["quiz", "Проверить понимание"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        aria-pressed={mode === id}
                        onClick={() => {
                          setMode(id)
                          setTarget(null)
                          navigate("discuss", worldView, id)
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {mode === "quiz" &&
                    (quizOpen && quizQuestions?.length && (!shell.episodeScenes || seasonNow === pathSeason) ? (
                      <InceptionUnderstandingCheck
                        key={seasonNow}
                        season={seasonNow}
                        questions={quizQuestions}
                        topics={seasonConfusion}
                        recordTitle={`«${work.title}» · сезон ${seasonNow} · После финала`}
                        onSave={(text) => addNote(work.id, bookmark, text)}
                        onOpenNotes={() => navigate("records")}
                        onReview={(id) => {
                          setTopicId(id)
                          setTarget(null)
                          setMode("explain")
                          navigate("discuss", worldView, "explain")
                          requestAnimationFrame(() => panel.current?.focus())
                        }}
                      />
                    ) : (
                      shell.episodeScenes && seasonNow !== pathSeason ? (
                        <div className="film-boundary">
                          <p>Чтобы ответить на вопросы, вернитесь к сезону, в котором оставили закладку.</p>
                          <button className="master-secondary" onClick={() => selectSeason(seasonNow)}>Вернуться в сезон {seasonNow}</button>
                        </div>
                      ) : <div className="film-boundary">
                        <h2>{shell.copy.quizLockedTitle}</h2>
                        <p>{shell.copy.quizLockedBody}</p>
                        <button
                          className="master-primary"
                          disabled={saving || !storeReady}
                          onClick={() => void markMiniSeriesFinished()}
                        >
                          {saving
                            ? "Сохраняем…"
                            : multiSeason
                              ? `Отметить: ${seriesSeasonCompletedLabel(shell, seasonNow)}`
                              : shell.copy.markCompletedLabel}
                        </button>
                      </div>
                    ))}
                  {mode !== "quiz" && (
                    <>
                      {mode === "explain" && topic && (
                        <div className="film-explanations">
                          <h2>Разбор сцен</h2>
                          <div className="film-topic-buttons">
                            {seasonConfusion.map((node) => (
                              <button
                                key={node.id}
                                aria-pressed={node.id === topic.id}
                                onClick={() => {
                                  setTopicId(node.id)
                                  setTarget(null)
                                }}
                              >
                                {node.title}
                              </button>
                            ))}
                          </div>
                          <section className="film-prepared" aria-live="polite">
                            <p className="film-eyebrow">
                              {`Сцена · ${formatBookmark(topic.unlockedAt)}`}
                            </p>
                            <h3>{topic.title}</h3>
                            <p>{topic.summary}</p>
                            <p className="film-question">{topic.discussionQuestion}</p>
                          </section>
                        </div>
                      )}
                      {subject && (
                        <div className="master-discussion-subject">
                          <div>
                            <p>Обсуждаем {subject.kind === "scene" ? "сцену" : subject.kind === "character" ? "героя" : "место"}</p>
                            <h3>{subject.label}</h3>
                            {shell.episodeScenes && subject.kind === "scene" && (
                              <button className="master-text-button" onClick={() => showMaterial(worldView === "places" ? "places" : "cast", "series-cases")}>
                                ← К серии
                              </button>
                            )}
                          </div>
                          <button className="master-secondary" onClick={() => discuss()}>
                            Поговорить о сериале
                          </button>
                        </div>
                      )}
                      {free && guest ? <p role="status">Для разговора с лисом войдите в аккаунт. Разборы сцен и вопросы после финала доступны без входа.</p> : <WorkAiChat
                        key={`${mode}:${subject?.key ?? (mode === "explain" ? topic?.id : "all")}`}
                        work={work}
                        bookmark={bookmark}
                        feature={mode}
                        title={mode === "companion" ? "Поговорить с лисом" : "Спросить о сцене"}
                        subtitle="Обсуждаем только просмотренные серии"
                        prompts={
                          subject?.prompts ??
                          (mode === "explain" && topic
                            ? [topic.title]
                            : (shortEpisodeLabel ? seasonConfusion.slice(-3).reverse() : seasonConfusion).map((node) => node.title))
                        }
                        promptsLabel="Можно начать с вопроса"
                        emptyHint="Выберите вопрос или напишите, что вас задело в этой сцене."
                        placeholder="Что хочется обсудить?"
                        noBookmarkHint="Сначала отметьте просмотренную серию."
                        showNoWorldBanner={false}
                        statusAfterTitle
                        className="series-ai-chat"
                        discussionTarget={
                          subject
                            ? target ?? undefined
                            : mode === "explain" && topic
                              ? { kind: "scene", id: topic.id }
                              : undefined
                        }
                        discussionKey={
                          subject?.key ??
                          (mode === "explain" && topic ? `scene:${topic.id}` : undefined)
                        }
                      />}
                    </>
                  )}
                </>
              ))}

            {section === "records" && (
              <>
                <h2>Впечатления от серии</h2>
                <p className="master-records-intro">
                  Заметки к этой серии останутся в этом браузере.
                </p>
                <WorkDiary work={work} bookmark={bookmark} title="Личные заметки" />
              </>
            )}
          </section>

          <details className="film-sources">
            <summary>О разборе и источниках</summary>
            <p>{shell.copy.sourcesDisclaimer}</p>
            <ul>
              {(about.sources ?? []).map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
            {visibleGuides.length > 0 && (
              <p className="master-small">Серии в путеводителе: {visibleGuides.map((g) => g.label).join(" · ")}</p>
            )}
          </details>
        </div>
      </div>
      {drawer.request && section === "world" && open && world && (
        <SeriesDiscussion work={work} world={world} bookmark={bookmark}
          target={drawer.request} close={drawer.close} />
      )}
    </article>
  )
}
