import type { Bookmark, UsageEvent } from "@/lib/types"
import type { ProviderIssue } from "@/lib/ai/provider-status"

export type AiFeature = "companion" | "explain"

export type AiHistoryMessage = {
  role: "user" | "assistant"
  content: string
}

export type AiRequest = {
  feature: AiFeature
  workId: string
  bookmark: Bookmark
  message: string
  history?: AiHistoryMessage[]
  userId?: string
  /** When true, strip curated world depth (locked closed world). */
  thinWorld?: boolean
}

export type AiMode = "yandex" | "local"

export type AiResponse = {
  reply: string
  mode: AiMode
  fallbackReason?: "not_configured" | "provider_unavailable"
  providerIssue?: ProviderIssue
  usage?: UsageEvent
}

export type AiContext = {
  workTitle: string
  bookmarkLabel: string
  characters: { name: string; role?: string }[]
  places: { name: string; note?: string }[]
  chapterGuides: { label: string; hint: string }[]
  confusionNodes: {
    title: string
    summary?: string
    discussionQuestion?: string
  }[]
}
