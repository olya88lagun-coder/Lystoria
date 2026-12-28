import type { Bookmark, EpisodeGuide } from "./types"

export const darkSeasonLengths = [10, 8, 8] as const
export type DarkScene = EpisodeGuide & { question: string; reading: string }
type Episode = Extract<Bookmark, { kind: "episode" }>

export function darkBookmark(season: number, episode: number): Episode | null {
  const length = darkSeasonLengths[season - 1]
  if (!Number.isInteger(season) || !length || (episode === 0 && season !== 1) || !Number.isInteger(episode) || episode < 0 || episode > length) return null
  return {
    kind: "episode", season, episode,
    label: episode ? `Сезон ${season} · Серия ${episode}` : "Начало",
  }
}
