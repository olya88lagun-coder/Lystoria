import type { Bookmark } from "@/lib/types"

/** Cross-kind bookmarks are not unlockable against each other unless both are `moment` with the same label. */
export function isUnlocked(unlockedAt: Bookmark, current: Bookmark): boolean {
  if (unlockedAt.kind !== current.kind) {
    return (
      unlockedAt.kind === "moment" &&
      current.kind === "moment" &&
      unlockedAt.label === current.label
    )
  }

  switch (unlockedAt.kind) {
    case "chapter":
      return unlockedAt.index <= current.index
    case "episode":
      if (unlockedAt.season !== current.season) {
        return unlockedAt.season < current.season
      }
      return unlockedAt.episode <= current.episode
    case "timecode":
      return unlockedAt.seconds <= current.seconds
    case "moment":
      return unlockedAt.label === current.label
    default: {
      const _exhaustive: never = unlockedAt
      return _exhaustive
    }
  }
}

/** Cross-kind compares return 0 (incomparable); same-kind sorts by position fields. */
export function compareBookmarks(a: Bookmark, b: Bookmark): number {
  if (a.kind !== b.kind) {
    return 0
  }

  switch (a.kind) {
    case "chapter":
      return a.index - b.index
    case "episode": {
      if (a.season !== b.season) {
        return a.season - b.season
      }
      return a.episode - b.episode
    }
    case "timecode":
      return a.seconds - b.seconds
    case "moment":
      return a.label.localeCompare(b.label, "ru")
    default: {
      const _exhaustive: never = a
      return _exhaustive
    }
  }
}

export function formatBookmark(bookmark: Bookmark): string {
  if (bookmark.label.trim()) {
    return bookmark.label
  }

  switch (bookmark.kind) {
    case "chapter":
      return `Глава ${bookmark.index}`
    case "episode":
      return `S${String(bookmark.season).padStart(2, "0")}E${String(bookmark.episode).padStart(2, "0")}`
    case "timecode": {
      const h = Math.floor(bookmark.seconds / 3600)
      const m = Math.floor((bookmark.seconds % 3600) / 60)
      const s = bookmark.seconds % 60
      if (h > 0) {
        return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      }
      return `${m}:${String(s).padStart(2, "0")}`
    }
    case "moment":
      return bookmark.label
    default: {
      const _exhaustive: never = bookmark
      return _exhaustive
    }
  }
}