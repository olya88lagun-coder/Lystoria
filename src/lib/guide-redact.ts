import "server-only"

import { isUnlocked } from "@/lib/bookmark"
import type { Bookmark, ChapterGuide, EpisodeGuide } from "@/lib/types"

/**
 * Keep the full navigation grid (indexes/labels) for the bookmark picker,
 * but strip spoiler hints for segments still ahead of the bookmark.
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
    return open ? guide : { ...guide, hint: "" }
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
