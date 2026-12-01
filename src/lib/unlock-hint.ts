import type { Bookmark } from "@/lib/types"

/** Short teaser fragment for locked cast/atlas items — no spoilers beyond chapter number. */
export function unlockHint(unlockedAt: Bookmark): string {
  if (unlockedAt.kind === "chapter" && unlockedAt.index > 0) {
    return `с главы ${unlockedAt.index}`
  }
  if (unlockedAt.kind === "episode") {
    return `с S${String(unlockedAt.season).padStart(2, "0")}E${String(unlockedAt.episode).padStart(2, "0")}`
  }
  if (unlockedAt.kind === "timecode" && unlockedAt.seconds > 0) {
    return "дальше по фильму"
  }
  return "ещё за закладкой"
}

export function chapterFromBookmark(unlockedAt: Bookmark): number | null {
  if (unlockedAt.kind === "chapter" && unlockedAt.index > 0) {
    return unlockedAt.index
  }
  return null
}
