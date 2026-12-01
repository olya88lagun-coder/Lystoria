import type { AppState } from "@/lib/types"

export const STORAGE_KEY = "echo-reading-state-v1"

export const defaultState: AppState = {
  progress: {},
  notes: [],
  quotes: [],
  chats: [],
  words: [],
  streak: { count: 0, lastActiveDate: null },
  sparks: 0,
}

export function loadState(): AppState {
  if (typeof window === "undefined") return defaultState
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState
    const parsed = JSON.parse(raw) as AppState
    return {
      ...defaultState,
      ...parsed,
      streak: { ...defaultState.streak, ...parsed.streak },
      progress: parsed.progress ?? {},
      notes: parsed.notes ?? [],
      quotes: parsed.quotes ?? [],
      chats: parsed.chats ?? [],
      words: parsed.words ?? [],
      sparks: parsed.sparks ?? 0,
    }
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
