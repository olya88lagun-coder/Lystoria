import { describe, expect, it } from "vitest"
import type { AppState, Bookmark } from "@/lib/types"
import {
  LEGACY_STORAGE_KEY,
  STORAGE_KEY,
  defaultState,
  defaultWorkProgress,
  migrateV1Payload,
  normalizeAppState,
  serializeState,
} from "@/lib/storage"

const chapter = (index: number): Bookmark => ({
  kind: "chapter",
  index,
  label: index > 0 ? `Глава ${index}` : "Начало",
})

describe("normalizeAppState", () => {
  it("returns default when input is empty", () => {
    expect(normalizeAppState(null)).toEqual(defaultState)
    expect(normalizeAppState(undefined)).toEqual(defaultState)
  })

  it("round-trips bookmark progress through serialize", () => {
    const state: AppState = {
      ...defaultState,
      progress: {
        "master-and-margarita": {
          workId: "master-and-margarita",
          bookmark: chapter(3),
          status: "in_progress",
          rating: 9,
          liked: true,
          lastActiveAt: "2026-12-01T10:00:00.000Z",
        },
      },
    }
    const parsed = normalizeAppState(JSON.parse(serializeState(state)))
    expect(parsed.progress["master-and-margarita"]?.bookmark).toEqual(chapter(3))
    expect(parsed.progress["master-and-margarita"]?.status).toBe("in_progress")
  })
})

describe("defaultWorkProgress", () => {
  it("starts at chapter zero bookmark for books", () => {
    const p = defaultWorkProgress("master-and-margarita")
    expect(p.workId).toBe("master-and-margarita")
    expect(p.bookmark).toEqual(chapter(0))
    expect(p.status).toBe("want")
  })

  it("starts at episode zero for series", () => {
    const p = defaultWorkProgress("chernobyl")
    expect(p.bookmark).toEqual({
      kind: "episode",
      season: 1,
      episode: 0,
      label: "Начало",
    })
  })
})

describe("migrateV1Payload", () => {
  it("maps legacy book progress to work bookmarks", () => {
    const legacy = {
      progress: {
        "master-and-margarita": {
          bookId: "master-and-margarita",
          status: "reading",
          chapterNumber: 5,
          rating: 8,
          liked: false,
          lastReadAt: "2026-11-01T12:00:00.000Z",
        },
      },
      notes: [
        {
          id: "n1",
          bookId: "master-and-margarita",
          chapterNumber: 5,
          text: "заметка",
          createdAt: "2026-11-01T12:01:00.000Z",
        },
      ],
      chats: [],
      quotes: [],
      words: [],
      streak: { count: 2, lastActiveDate: "2026-11-30" },
      sparks: 10,
    }
    const migrated = migrateV1Payload(legacy)
    expect(migrated.progress["master-and-margarita"]?.bookmark).toEqual(chapter(5))
    expect(migrated.progress["master-and-margarita"]?.status).toBe("in_progress")
    expect(migrated.notes[0]?.workId).toBe("master-and-margarita")
    expect(migrated.notes[0]?.bookmark).toEqual(chapter(5))
    expect(migrated.streak.count).toBe(2)
    expect(migrated.sparks).toBe(10)
  })
})

describe("storage keys", () => {
  it("uses v2 key and keeps legacy key for migration", () => {
    expect(STORAGE_KEY).toBe("echo-state-v2")
    expect(LEGACY_STORAGE_KEY).toBe("echo-reading-state-v1")
  })
})