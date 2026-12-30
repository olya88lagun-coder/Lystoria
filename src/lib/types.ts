export type WorkKind = "book" | "film" | "series"

export type Work = {
  id: string
  kind: WorkKind
  title: string
  author?: string
  year?: number
  /** Public runtime used by the watched action, independent of private story data. */
  durationMinutes?: number
  country?: string
  genre?: string
  coverTone?: string
  /** Curated cover art path, e.g. `/covers/master-and-margarita.jpg`. */
  coverSrc?: string
  /** Wide full-bleed hero; if omitted the page falls back to `coverSrc`. */
  headerSrc?: string
  synopsis?: string
  hasWorld?: boolean
}

export type Bookmark =
  | { kind: "chapter"; index: number; label: string }
  | { kind: "episode"; season: number; episode: number; label: string }
  | { kind: "timecode"; seconds: number; label: string }
  | { kind: "moment"; label: string }

/** Quiet page wash for a closed world — image and/or tint, no faces in frame. */
export type WorldAtmosphere = {
  /** Optional photo wash; without it the page uses tint only. */
  imageSrc?: string
  /** Optional CSS accent for soft lamp glow, e.g. rgba ochre. */
  glow?: string
  /** Base wash color when image is absent. */
  tint?: string
}

/** Segment guide for books (chapters). */
export type ChapterGuide = { index: number; label: string; hint: string }

/** Chapter artwork kept server-side until its reading boundary is reached. */
export type ChapterIllustration = {
  index: number
  src: string
  alt: string
  description: string
  unlockedAt: Bookmark
}

/** Segment guide for series — scales to multi-season titles. */
export type EpisodeGuide = {
  season: number
  episode: number
  label: string
  hint: string
}

export type World = {
  workId: string
  /** Thematic background on the work page (closed worlds only). */
  atmosphere?: WorldAtmosphere
  /** Locked cast silhouette for this world. */
  silhouetteSrc?: string
  /** Fog placeholder for locked atlas places. */
  placeFogSrc?: string
  chapterGuides?: ChapterGuide[]
  /** Spoiler-gated scene art; redact before sending a world to the client. */
  chapterIllustrations?: ChapterIllustration[]
  /** Ordered episode grid for series closed worlds. */
  episodeGuides?: EpisodeGuide[]
  /** Display labels for atlas/timeline axes (layer id → title). */
  layerLabels?: Record<string, string>
  characters: Character[]
  relations: Relation[]
  places: Place[]
  timeline: TimelineEvent[]
  confusionNodes: ConfusionNode[]
  /** Delivered only after the editorial reading boundary; never import book answers into public UI modules. */
  understandingCheck?: UnderstandingCheck
  /**
   * Per-season checks for long-running series. Prefer these over `understandingCheck`
   * when present; redact exposes only the matching unlocked season as `understandingCheck`.
   */
  understandingChecks?: UnderstandingCheck[]
}

/** Single quiz gate — optional `season` for long-running series shells. */
export type UnderstandingCheck = {
  season?: number
  unlockedAt: Bookmark
  questions: UnderstandingQuestion[]
}

export type UnderstandingQuestionBase = {
  id: string
  title: string
  topicId: string
  options: { id: string; text: string; feedback: string }[]
}

export type UnderstandingQuestion = UnderstandingQuestionBase &
  ({ kind: "observation"; correctId: string } | { kind: "reflection"; correctId?: never })

/** Curated portrait brief for a world — one visual language per World. */
export type CharacterPortrait = {
  /** Appearance text used to author the illustration prompt. */
  description: string
  /** Public path to curated image, e.g. `/portraits/<world>/woland.jpg`. */
  imageSrc?: string
  /** Shared world palette token (SVG fallback / accents). */
  accent: "ink" | "ochre" | "ember" | "mist" | "blood" | "gold"
  /** Motif for SVG fallback when imageSrc is missing. */
  motif:
    | "cloak"
    | "hat"
    | "cat"
    | "crown"
    | "quill"
    | "wing"
    | "mask"
    | "spectacles"
}

export type Character = {
  id: string
  name: string
  role?: string
  unlockedAt: Bookmark
  /**
   * Seasons where this person stays in the season-scoped cast.
   * Defaults to the unlock season only (newcomers). Continuing cast lists every season they appear in.
   */
  seasons?: number[]
  portrait?: CharacterPortrait
}

export type Relation = {
  from: string
  to: string
  relation: string
  unlockedAt: Bookmark
}

/** Story plane / atlas axis id — free string so worlds can define their own. */
export type PlaceLayer = string

export type Place = {
  id: string
  name: string
  note?: string
  unlockedAt: Bookmark
  /**
   * Seasons where this place stays on the season-scoped map.
   * Defaults to the unlock season only. Recurring locations list every season they appear in.
   */
  seasons?: number[]
  /** Which story plane the place belongs to. */
  layer?: PlaceLayer
  /** Position on the atlas map board, percent 0–100. */
  map?: { x: number; y: number }
  /** Curated place vignette, e.g. `/places/<world>/ponds.jpg`. */
  imageSrc?: string
}

export type TimelineEvent = {
  id: string
  label: string
  /** Curated scene references, filtered to the reader's boundary on the server. */
  placeIds?: string[]
  characterIds?: string[]
  axis?: string
  unlockedAt: Bookmark
}

export type ConfusionNode = {
  id: string
  title: string
  shortTitle?: string
  summary?: string
  discussionQuestion?: string
  imageSrc?: string
  unlockedAt: Bookmark
}

export const souvenirNames = {
  lantern: "Фонарь",
  ticket: "Театральный билет",
  watch: "Карманные часы",
  rose: "Закладка с розой",
} as const
export type Souvenir = keyof typeof souvenirNames

export type Note = {
  souvenir?: { kind: Souvenir; placedAt: string }
  origin?: "onegin-opening" | "room" | "lesson" | "diary"
  id: string
  workId: string
  bookmark: Bookmark
  text: string
  createdAt: string
  updatedAt?: string
  deletedAt?: string
}

export type ChatMessage = {
  id: string
  workId: string
  /** Which work tab owns this thread — companion and explain stay separate. */
  feature?: "companion" | "explain"
  discussionKey?: string
  role: "user" | "assistant"
  content: string
  bookmark: Bookmark
  createdAt: string
}

export type WorkProgressStatus = "want" | "in_progress" | "finished"

export type WorkProgress = {
  workId: string
  bookmark: Bookmark
  status?: WorkProgressStatus
  letter?: { chapter: number; text: string; reply?: string }
  rating?: number | null
  liked?: boolean
  lastActiveAt?: string | null
}

export type AppState = {
  reader?: import("./reader-preferences").ReaderPreferences
  progress: Record<string, WorkProgress>
  notes: Note[]
  chats: ChatMessage[]
  streak: {
    count: number
    lastActiveDate: string | null
  }
  sparks: number
}

export type WorldAccess = "free" | "owned" | "plan"

export type UsageEvent = {
  id: string
  userId?: string
  workId: string
  feature: "companion" | "explain" | string
  model?: string
  tokensIn?: number
  tokensOut?: number
  estimate?: number
  createdAt: string
}
