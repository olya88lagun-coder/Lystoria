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
  bookmark: Bookmark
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
    return open ? guide : { ...guide, hint: "" }
  })
}
