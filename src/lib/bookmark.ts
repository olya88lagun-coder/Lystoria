import type { Bookmark } from "@/lib/types"

/** Cross-kind bookmarks are not unlockable against each other unless both are `moment` with the same label. */
export function isUnlocked(unlockedAt: Bookmark, current: Bookmark): boolean {
  // Unequal kinds never unlock (moment equality is handled in the same-kind branch).
  if (unlockedAt.kind !== current.kind) {
    return false
  }

  if (unlockedAt.kind === "chapter" && current.kind === "chapter") {
    return unlockedAt.index <= current.index
  }
  if (unlockedAt.kind === "episode" && current.kind === "episode") {
    if (unlockedAt.season !== current.season) {
      return unlockedAt.season < current.season
    }
    return unlockedAt.episode <= current.episode
  }
  if (unlockedAt.kind === "timecode" && current.kind === "timecode") {
    if (unlockedAt.label === "Фильм просмотрен" && current.label !== "Фильм просмотрен") return false
    return unlockedAt.seconds <= current.seconds
  }
  if (unlockedAt.kind === "moment" && current.kind === "moment") {
    return unlockedAt.label === current.label
  }
  return false
}

/** Cross-kind compares return 0 (incomparable); same-kind sorts by position fields. */
export function compareBookmarks(a: Bookmark, b: Bookmark): number {
  if (a.kind !== b.kind) {
    return 0
  }

  if (a.kind === "chapter" && b.kind === "chapter") {
    return a.index - b.index
  }
  if (a.kind === "episode" && b.kind === "episode") {
    if (a.season !== b.season) {
      return a.season - b.season
    }
    return a.episode - b.episode
  }
  if (a.kind === "timecode" && b.kind === "timecode") {
    return a.seconds - b.seconds
  }
  if (a.kind === "moment" && b.kind === "moment") {
    return a.label.localeCompare(b.label, "ru")
  }
  return 0
}

export function formatBookmark(bookmark: Bookmark): string {
  if (bookmark.label.trim()) {
    return bookmark.label
  }

  if (bookmark.kind === "chapter") {
    return `Глава ${bookmark.index}`
  }
  if (bookmark.kind === "episode") {
    return `S${String(bookmark.season).padStart(2, "0")}E${String(bookmark.episode).padStart(2, "0")}`
  }
  if (bookmark.kind === "timecode") {
    const h = Math.floor(bookmark.seconds / 3600)
    const m = Math.floor((bookmark.seconds % 3600) / 60)
    const s = bookmark.seconds % 60
    if (h > 0) {
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    }
    return `${m}:${String(s).padStart(2, "0")}`
  }
  return bookmark.label
}
