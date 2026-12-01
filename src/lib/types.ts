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
  synopsis?: string
  hasWorld?: boolean
}

export type Bookmark =
  | { kind: "chapter"; index: number; label: string }
  | { kind: "episode"; season: number; episode: number; label: string }
  | { kind: "timecode"; seconds: number; label: string }
  | { kind: "moment"; label: string }

export type World = {
  workId: string
  chapterGuides?: { index: number; label: string; hint: string }[]
  characters: Character[]
  relations: Relation[]
  places: Place[]
  timeline: TimelineEvent[]
  confusionNodes: ConfusionNode[]
}

export type Character = {
  id: string
  name: string
  role?: string
  unlockedAt: Bookmark
}

export type Relation = {
  from: string
  to: string
  relation: string
  unlockedAt: Bookmark
}

export type Place = {
  id: string
  name: string
  note?: string
  unlockedAt: Bookmark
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