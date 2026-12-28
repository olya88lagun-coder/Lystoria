"use client"

import type { Bookmark, EpisodeGuide } from "@/lib/types"
import type { SeriesSeasonSpec } from "@/lib/series-shell"

export type SeriesEpisodePathProps = {
  seasons: readonly SeriesSeasonSpec[]
  guides: readonly EpisodeGuide[]
  bookmark: Bookmark
  selectedSeason: number
  onSelectSeason: (season: number) => void
  selectedEpisode?: number | null
  onSelectEpisode?: (season: number, episode: number) => void
  /** compact = About list; full = World interactive path */
  variant?: "compact" | "full"
  /** When parent already switches seasons (About chapters). */
  hideSeasonNav?: boolean
}

function buildSlots(
  season: SeriesSeasonSpec,
  guides: readonly EpisodeGuide[]
): { season: number; episode: number; label: string; hint: string }[] {
  const byEp = new Map(
    guides.filter((g) => g.season === season.season).map((g) => [g.episode, g])
  )
  return Array.from({ length: season.episodeCount }, (_, index) => {
    const episode = index + 1
    const guide = byEp.get(episode)
    return {
      season: season.season,
      episode,
      label: guide?.label?.trim() || `Серия ${episode}`,
      hint: guide?.hint?.trim() || "",
    }
  })
}

export function SeriesEpisodePath({
  seasons,
  guides,
  bookmark,
  selectedSeason,
  onSelectSeason,
  selectedEpisode = null,
  onSelectEpisode,
  variant = "full",
  hideSeasonNav = false,
}: SeriesEpisodePathProps) {
  const season =
    seasons.find((item) => item.season === selectedSeason) ?? seasons[0]
  if (!season) return null

  const slots = buildSlots(season, guides)
  const current =
    bookmark.kind === "episode" && bookmark.season === season.season
      ? bookmark.episode
      : bookmark.kind === "episode" && bookmark.season > season.season
        ? season.episodeCount
        : 0

  return (
    <div className={`series-episode-path series-episode-path--${variant}`}>
      {!hideSeasonNav && (
        <div className="master-subnav" aria-label="Сезоны пути">
          {seasons.map((item) => (
            <button
              key={item.season}
              type="button"
              aria-pressed={item.season === season.season}
              onClick={() => onSelectSeason(item.season)}
            >
              {item.title ?? `Сезон ${item.season}`}
              {item.year ? ` · ${item.year}` : ""}
            </button>
          ))}
        </div>
      )}

      {variant === "full" && (
        <p className="film-section-lead series-episode-path-lead">
          Здесь можно вспомнить, что случилось в просмотренных сериях. Описания следующих появятся, когда вы отметите их в разделе «Мой просмотр».
        </p>
      )}
      {variant === "compact" && slots.some((slot) => !slot.hint) && (
        <p className="series-episode-path-locked-note">
          Отметьте просмотренные серии, чтобы прочитать их краткое содержание.
        </p>
      )}

      <ol className="series-episode-path-list">
        {slots.map((slot) => {
          const open = slot.hint.length > 0
          const isCurrent = current === slot.episode
          const isPast = current > 0 && slot.episode < current
          const selected =
            selectedEpisode != null &&
            selectedEpisode === slot.episode &&
            season.season === selectedSeason
          const body = (
            <>
              <span className="series-episode-path-title">{slot.label}</span>
              {open ? (
                <span className="series-episode-path-hint">{slot.hint}</span>
              ) : null}
            </>
          )
          return (
            <li
              key={`${slot.season}-${slot.episode}`}
              className={[
                "series-episode-path-item",
                open ? "is-open" : "is-locked",
                isCurrent ? "is-current" : "",
                isPast ? "is-past" : "",
                selected ? "is-selected" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {onSelectEpisode ? (
                <button
                  type="button"
                  className="series-episode-path-button"
                  onClick={() => onSelectEpisode(slot.season, slot.episode)}
                  aria-current={selected ? "true" : undefined}
                >
                  {body}
                </button>
              ) : (
                <div className="series-episode-path-button">{body}</div>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
