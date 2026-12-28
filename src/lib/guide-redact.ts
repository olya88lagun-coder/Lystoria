import "server-only"

import { isUnlocked } from "@/lib/bookmark"
import type { Bookmark, ChapterGuide, EpisodeGuide } from "@/lib/types"

/**
 * Keep chapter numbers for navigation; future titles can themselves reveal plot.
 */
export function redactChapterGuides(
  guides: ChapterGuide[] | undefined,
  bookmark: Bookmark
): ChapterGuide[] {
  if (!guides?.length) return []
  return guides.map((guide) => {
    const open = isUnlocked(
      { kind: "chapter", index: guide.index, label: guide.label },
      bookmark
    )
    return open ? guide : { ...guide, label: `Глава ${guide.index}`, hint: "" }
  })
}

export function redactEpisodeGuides(
  guides: EpisodeGuide[] | undefined,
  bookmark: Bookmark,
  hideFutureTitles = false
): EpisodeGuide[] {
  if (!guides?.length) return []
  return guides.map((guide) => {
    const open = isUnlocked(
      {
        kind: "episode",
        season: guide.season,
        episode: guide.episode,
        label: guide.label,
      },
      bookmark
    )
    if (!hideFutureTitles) return open ? guide : { ...guide, hint: "" }
    // Keep the episode code for navigation without revealing a future title.
    return open ? guide : {
      season: guide.season,
      episode: guide.episode,
      label: `S${String(guide.season).padStart(2, "0")}E${String(guide.episode).padStart(2, "0")}`,
      hint: "",
    }
  })
}
