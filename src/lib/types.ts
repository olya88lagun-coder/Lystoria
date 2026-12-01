export type WorkKind = "book" | "film" | "series"

export type Work = {
  id: string
  kind: WorkKind
  title: string
  author?: string
  year?: number
  country?: string
  genre?: string
  coverTone?: string
  /** Curated cover art path, e.g. `/covers/master-and-margarita.jpg`. */
  coverSrc?: string
  synopsis?: string
  hasWorld?: boolean
}

export type Bookmark =
  | { kind: "chapter"; index: number; label: string }
  | { kind: "episode"; season: number; episode: number; label: string }
  | { kind: "timecode"; seconds: number; label: string }
  | { kind: "moment"; label: string }

/** Quiet page wash for a closed world — image + heavy scrim, no faces in frame. */
export type WorldAtmosphere = {
  imageSrc: string
  /** Optional CSS accent for soft lamp glow, e.g. rgba ochre. */
  glow?: string
}

export type World = {
  workId: string
  /** Thematic background on the work page (closed worlds only). */
  atmosphere?: WorldAtmosphere
  chapterGuides?: { index: number; label: string; hint: string }[]
  characters: Character[]
  relations: Relation[]
  places: Place[]
  timeline: TimelineEvent[]
  confusionNodes: ConfusionNode[]
}

/** Curated portrait brief for a world — one visual language per World. */
export type CharacterPortrait = {
  /** Appearance text used to author the illustration prompt. */
  description: string
  /** Public path to curated image, e.g. `/portraits/<world>/woland.jpg`. */
  imageSrc?: string
  /** Shared world palette token (SVG fallback / accents). */
  accent: "ink" | "ochre" | "ember" | "mist" | "blood" | "gold"
  /** Motif for SVG fallback when imageSrc is missing. */
  motif: "cloak" | "hat" | "cat" | "crown" | "quill" | "wing" | "mask" | "spectacles"
}

export type Character = {
  id: string
  name: string
  role?: string
  unlockedAt: Bookmark
  portrait?: CharacterPortrait
}

export type Relation = {
  from: string
  to: string
  relation: string
  unlockedAt: Bookmark
}

export type PlaceLayer = "moscow" | "pilate"

export type Place = {
  id: string
  name: string
  note?: string
  unlockedAt: Bookmark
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
  axis?: string
  unlockedAt: Bookmark
}

export type ConfusionNode = {
  id: string
  title: string
  summary?: string
  unlockedAt: Bookmark
}

export type Note = {
  id: string
  workId: string
  bookmark: Bookmark
  text: string
  createdAt: string
}

export type ChatMessage = {
  id: string
  workId: string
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
  rating?: number | null
  liked?: boolean
  lastActiveAt?: string | null
}

export type AppState = {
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