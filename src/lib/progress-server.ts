import { darkBookmark } from "@/lib/dark-guide"
import { sql } from "@/lib/db"
import type { Bookmark } from "@/lib/types"
import { getWork } from "@/lib/works"
import { getWorld } from "@/lib/worlds"

function isBookmark(value: unknown): value is Bookmark {
  if (!value || typeof value !== "object") return false
  const bookmark = value as Bookmark
  if (bookmark.kind === "chapter") {
    return typeof bookmark.index === "number" && typeof bookmark.label === "string"
  }
  if (bookmark.kind === "episode") {
    return (
      typeof bookmark.season === "number" &&
      typeof bookmark.episode === "number" &&
      typeof bookmark.label === "string"
    )
  }
  if (bookmark.kind === "timecode") {
    return typeof bookmark.seconds === "number" && typeof bookmark.label === "string"
  }
  if (bookmark.kind === "moment") {
    return typeof bookmark.label === "string"
  }
  return false
}

/** Reject garbage / impossible bookmarks for curated worlds. */
export function normalizeBookmarkForWork(
  workId: string,
  bookmark: Bookmark
): Bookmark | null {
  if (!isBookmark(bookmark)) return null
  const work = getWork(workId)
  if (!work) return null

  if (work.kind === "book") {
    if (bookmark.kind !== "chapter") return null
    const world = getWorld(workId)
    if (world?.chapterGuides?.length) {
      const max = Math.max(...world.chapterGuides.map((g) => g.index), 0)
      if (bookmark.index < 0 || bookmark.index > max) return null
      if (bookmark.index === 0) {
        return { kind: "chapter", index: 0, label: "Начало" }
      }
      const guide = world.chapterGuides.find((g) => g.index === bookmark.index)
      if (!guide) return null
      return { kind: "chapter", index: guide.index, label: guide.label }
    }
    if (bookmark.index < 0 || bookmark.index > 500) return null
    return bookmark
  }

  if (work.kind === "series") {
    if (bookmark.kind !== "episode") return null
    if (workId === "dark") return darkBookmark(bookmark.season, bookmark.episode)
    if (workId === "sherlock") {
      const { season, episode } = bookmark
      if (!Number.isInteger(season) || season < 1 || season > 4 ||
          !Number.isInteger(episode) || episode < 0 || episode > 3 || (!episode && season !== 1)) return null
      return { kind: "episode", season, episode, label: episode ? `Сезон ${season} · Серия ${episode}` : "Начало" }
    }
    if (bookmark.season < 1 || bookmark.season > 50) return null
    if (bookmark.episode < 0 || bookmark.episode > 100) return null
    const world = getWorld(workId)
    if (world?.episodeGuides?.length) {
      if (bookmark.episode === 0) {
        return {
          kind: "episode",
          season: bookmark.season,
          episode: 0,
          label: "Начало",
        }
      }
      const guide = world.episodeGuides.find(
        (g) => g.season === bookmark.season && g.episode === bookmark.episode
      )
      if (!guide) return null
      return {
        kind: "episode",
        season: guide.season,
        episode: guide.episode,
        label: guide.label,
      }
    }
    if (bookmark.episode === 0) {
      return {
        kind: "episode",
        season: bookmark.season,
        episode: 0,
        label: "Начало",
      }
    }
    return bookmark
  }

  if (work.kind === "film") {
    if (bookmark.kind !== "timecode") return null
    if (bookmark.seconds < 0 || bookmark.seconds > 60 * 60 * 8) return null
    return bookmark
  }

  return null
}

export type AppStage = "production" | "preview"

export function normalizeAppStage(stage: unknown): AppStage {
  return stage === "preview" ? "preview" : "production"
}

export async function saveServerBookmark(
  viewerSub: string,
  workId: string,
  bookmark: Bookmark,
  stage: AppStage
): Promise<Bookmark | null> {
  const normalized = normalizeBookmarkForWork(workId, bookmark)
  if (!normalized) return null
  const appStage = normalizeAppStage(stage)
  await sql(
    `INSERT INTO work_progress (viewer_sub, work_id, app_stage, bookmark, updated_at)
     VALUES ($1, $2, $3, $4::jsonb, NOW())
     ON CONFLICT (viewer_sub, work_id, app_stage)
     DO UPDATE SET bookmark = EXCLUDED.bookmark, updated_at = NOW()`,
    [viewerSub, workId, appStage, JSON.stringify(normalized)]
  )
  return normalized
}

export async function loadServerBookmark(
  viewerSub: string,
  workId: string,
  stage: AppStage
): Promise<Bookmark | null> {
  const appStage = normalizeAppStage(stage)
  const rows = await sql<{ bookmark: Bookmark | string }>(
    `SELECT bookmark FROM work_progress
     WHERE viewer_sub = $1 AND work_id = $2 AND app_stage = $3`,
    [viewerSub, workId, appStage]
  )
  const raw = rows[0]?.bookmark
  if (!raw) return null
  const parsed = typeof raw === "string" ? (JSON.parse(raw) as unknown) : raw
  if (!isBookmark(parsed)) return null
  return normalizeBookmarkForWork(workId, parsed)
}
