import { readPreferences } from "./reader-preferences"
import type { AppState, Bookmark, Note, ChatMessage, WorkProgress } from "@/lib/types"
import { souvenirNames, type Souvenir } from "./types"
import { getWork } from "@/lib/works"

export const STORAGE_KEY = "echo-state-v2"
export const LEGACY_STORAGE_KEY = "echo-reading-state-v1"

const defaultChapterBookmark = (index: number): Bookmark => ({
  kind: "chapter",
  index,
  label: index > 0 ? `Глава ${index}` : "Начало",
})

const defaultEpisodeBookmark = (): Bookmark => ({
  kind: "episode",
  season: 1,
  episode: 0,
  label: "Начало",
})

const defaultTimecodeBookmark = (): Bookmark => ({
  kind: "timecode",
  seconds: 0,
  label: "Начало",
})

export function defaultBookmarkForWork(workId: string): Bookmark {
  const work = getWork(workId)
  if (work?.kind === "series") return defaultEpisodeBookmark()
  if (work?.kind === "film") return defaultTimecodeBookmark()
  return defaultChapterBookmark(0)
}

export const defaultState: AppState = {
  progress: {},
  notes: [],
  chats: [],
  streak: { count: 0, lastActiveDate: null },
  sparks: 0,
}

const defaultProgressCache = new Map<string, WorkProgress>()

export function defaultWorkProgress(workId: string): WorkProgress {
  const cached = defaultProgressCache.get(workId)
  if (cached) return cached
  const created: WorkProgress = {
    workId,
    bookmark: defaultBookmarkForWork(workId),
    status: "want",
    rating: null,
    liked: false,
    lastActiveAt: null,
  }
  defaultProgressCache.set(workId, created)
  return created
}

function isBookmark(value: unknown): value is Bookmark {
  if (!value || typeof value !== "object") return false
  const kind = (value as Bookmark).kind
  if (kind === "chapter") return typeof (value as { index: number }).index === "number"
  if (kind === "episode") {
    const v = value as { season: number; episode: number }
    return typeof v.season === "number" && typeof v.episode === "number"
  }
  if (kind === "timecode") return typeof (value as { seconds: number }).seconds === "number"
  if (kind === "moment") return typeof (value as { label: string }).label === "string"
  return false
}

function normalizeProgress(
  progress: Record<string, unknown> | undefined
): AppState["progress"] {
  if (!progress) return {}
  const out: AppState["progress"] = {}
  for (const [key, raw] of Object.entries(progress)) {
    if (!raw || typeof raw !== "object") continue
    const item = raw as Record<string, unknown>
    const workId = typeof item.workId === "string" ? item.workId : key
    const bookmark = isBookmark(item.bookmark)
      ? item.bookmark
      : defaultBookmarkForWork(workId)
  const status = item.status
    const normalizedStatus =
      status === "in_progress" || status === "finished" || status === "want"
        ? status
        : undefined
    const letter = item.letter as { chapter?: unknown; text?: unknown; reply?: unknown } | undefined
    const validLetter = typeof letter?.chapter === "number" && Number.isSafeInteger(letter.chapter)
      && letter.chapter > 0 && typeof letter.text === "string" && letter.text.trim() && letter.text.length <= 1200
      ? {
          chapter: letter.chapter, text: letter.text.trim(),
          ...(typeof letter.reply === "string" && letter.reply.trim() && letter.reply.length <= 1200
            ? { reply: letter.reply.trim() } : {}),
        } : null
    out[workId] = {
      ...(validLetter ? { letter: validLetter } : {}),
      workId,
      bookmark,
      status: normalizedStatus,
      rating: typeof item.rating === "number" ? item.rating : item.rating === null ? null : undefined,
      liked: typeof item.liked === "boolean" ? item.liked : undefined,
      lastActiveAt:
        typeof item.lastActiveAt === "string" ? item.lastActiveAt : item.lastActiveAt === null ? null : undefined,
    }
  }
  return out
}

function normalizeNote(raw: unknown): Note | null {
  if (!raw || typeof raw !== "object") return null
  const item = raw as Record<string, unknown>
  if (typeof item.id !== "string" || typeof item.text !== "string") return null
  const workId = typeof item.workId === "string" ? item.workId : typeof item.bookId === "string" ? item.bookId : null
  if (!workId) return null
  const bookmark = isBookmark(item.bookmark)
    ? item.bookmark
    : typeof item.chapterNumber === "number"
      ? defaultChapterBookmark(item.chapterNumber)
      : null
  if (!bookmark) return null
  const pin = item.souvenir as { kind?: unknown; placedAt?: unknown } | null
  return {
    ...(typeof pin?.kind === "string" && Object.hasOwn(souvenirNames, pin.kind)
      && typeof pin.placedAt === "string" && Number.isFinite(Date.parse(pin.placedAt))
      ? { souvenir: { kind: pin.kind as Souvenir, placedAt: pin.placedAt } } : {}),
    id: item.id,
    workId,
    bookmark,
    text: item.text,
    ...(item.origin === "onegin-opening" || item.origin === "room" || item.origin === "lesson" || item.origin === "diary" ? { origin: item.origin } : {}),
    updatedAt: typeof item.updatedAt === "string" && Number.isFinite(Date.parse(item.updatedAt)) ? item.updatedAt : undefined,
    deletedAt: typeof item.deletedAt === "string" && Number.isFinite(Date.parse(item.deletedAt)) ? item.deletedAt : undefined,
    createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
  }
}

function normalizeChat(raw: unknown): ChatMessage | null {
  if (!raw || typeof raw !== "object") return null
  const item = raw as Record<string, unknown>
  if (
    typeof item.id !== "string" ||
    typeof item.content !== "string" ||
    (item.role !== "user" && item.role !== "assistant")
  ) {
    return null
  }
  const workId = typeof item.workId === "string" ? item.workId : typeof item.bookId === "string" ? item.bookId : null
  if (!workId) return null
  const bookmark = isBookmark(item.bookmark)
    ? item.bookmark
    : typeof item.chapterNumber === "number"
      ? defaultChapterBookmark(item.chapterNumber)
      : null
  if (!bookmark) return null
  const feature =
    item.feature === "explain" || item.feature === "companion"
      ? item.feature
      : "companion"
  return {
    id: item.id,
    workId,
    feature,
    discussionKey: typeof item.discussionKey === "string" && /^(character|place|scene):[a-z0-9-]{1,100}$/.test(item.discussionKey) ? item.discussionKey : undefined,
    role: item.role,
    content: item.content,
    bookmark,
    createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
  }
}

export function normalizeAppState(input: unknown): AppState {
  if (!input || typeof input !== "object") return { ...defaultState }
  const parsed = input as Record<string, unknown>
  const notes = Array.isArray(parsed.notes)
    ? parsed.notes.map(normalizeNote).filter((n): n is Note => n !== null)
    : []
  const chats = Array.isArray(parsed.chats)
    ? parsed.chats.map(normalizeChat).filter((c): c is ChatMessage => c !== null)
    : []
  const streakRaw = parsed.streak
  const streak =
    streakRaw && typeof streakRaw === "object"
      ? {
          count: typeof (streakRaw as { count: number }).count === "number" ? (streakRaw as { count: number }).count : 0,
          lastActiveDate:
            typeof (streakRaw as { lastActiveDate: unknown }).lastActiveDate === "string"
              ? (streakRaw as { lastActiveDate: string }).lastActiveDate
              : (streakRaw as { lastActiveDate: null }).lastActiveDate === null
                ? null
                : null,
        }
      : defaultState.streak
  return {
    ...defaultState,
    ...(parsed.reader ? { reader: readPreferences(parsed.reader) } : {}),
    progress: normalizeProgress(parsed.progress as Record<string, unknown> | undefined),
    notes,
    chats,
    streak: { ...defaultState.streak, ...streak },
    sparks: typeof parsed.sparks === "number" ? parsed.sparks : defaultState.sparks,
  }
}

type LegacyProgress = {
  bookId?: string
  status?: string
  chapterNumber?: number
  rating?: number | null
  liked?: boolean
  lastReadAt?: string | null
}

function mapLegacyStatus(status: string | undefined): WorkProgress["status"] {
  if (status === "reading") return "in_progress"
  if (status === "finished") return "finished"
  if (status === "want") return "want"
  return undefined
}

export function migrateV1Payload(legacy: unknown): AppState {
  if (!legacy || typeof legacy !== "object") return { ...defaultState }
  const src = legacy as Record<string, unknown>
  const progress: AppState["progress"] = {}
  if (src.progress && typeof src.progress === "object") {
    for (const [key, raw] of Object.entries(src.progress as Record<string, unknown>)) {
      if (!raw || typeof raw !== "object") continue
      const item = raw as LegacyProgress
      const workId = item.bookId ?? key
      const chapterNumber = typeof item.chapterNumber === "number" ? item.chapterNumber : 0
      progress[workId] = {
        workId,
        bookmark: defaultChapterBookmark(chapterNumber),
        status: mapLegacyStatus(item.status),
        rating: item.rating ?? null,
        liked: item.liked,
        lastActiveAt: item.lastReadAt ?? null,
      }
    }
  }
  return normalizeAppState({
    progress,
    notes: src.notes ?? [],
    chats: src.chats ?? [],
    streak: src.streak,
    sparks: src.sparks,
  })
}

export function serializeState(state: AppState): string {
  return JSON.stringify(state)
}

function readLegacyV1(): AppState | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return null
    return migrateV1Payload(JSON.parse(raw))
  } catch {
    return null
  }
}

export function loadState(): AppState {
  if (typeof window === "undefined") return defaultState
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) return normalizeAppState(JSON.parse(raw))
    const migrated = readLegacyV1()
    if (migrated) {
      saveState(migrated)
      return migrated
    }
    return defaultState
  } catch {
    return defaultState
  }
}

export function saveState(state: AppState) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10)
}
