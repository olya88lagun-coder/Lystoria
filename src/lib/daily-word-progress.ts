import { utcDayKey } from "./word-game-words"

const STORAGE_KEY = "listoria.daily-six-words.v1"

export type DailySixProgress = {
  dayKey: string
  /** Index of the word currently shown (0..5). Stays put until the player advances. */
  index: number
  score: number
  completed: boolean
  results: boolean[]
  streak: number
  lastCompletedDayKey: string | null
  /** True after an answer for the current index, before pressing «дальше». */
  awaitingNext: boolean
  lastAnswer: string | null
}

const empty = (
  dayKey: string,
  streak = 0,
  lastCompletedDayKey: string | null = null,
): DailySixProgress => ({
  dayKey,
  index: 0,
  score: 0,
  completed: false,
  results: [],
  streak,
  lastCompletedDayKey,
  awaitingNext: false,
  lastAnswer: null,
})

function previousUtcDayKey(dayKey: string): string {
  const [y, m, d] = dayKey.split("-").map(Number)
  const dt = new Date(Date.UTC(y!, m! - 1, d!))
  dt.setUTCDate(dt.getUTCDate() - 1)
  return dt.toISOString().slice(0, 10)
}

export function readDailySixProgress(now = new Date()): DailySixProgress {
  const today = utcDayKey(now)
  if (typeof window === "undefined") return empty(today)

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return empty(today)
    const parsed = JSON.parse(raw) as Partial<DailySixProgress>
    const streak = typeof parsed.streak === "number" ? parsed.streak : 0
    const lastCompletedDayKey =
      typeof parsed.lastCompletedDayKey === "string"
        ? parsed.lastCompletedDayKey
        : null

    if (parsed.dayKey !== today) {
      return empty(today, streak, lastCompletedDayKey)
    }

    return {
      dayKey: today,
      index: typeof parsed.index === "number" ? parsed.index : 0,
      score: typeof parsed.score === "number" ? parsed.score : 0,
      completed: Boolean(parsed.completed),
      results: Array.isArray(parsed.results)
        ? parsed.results.map((value) => Boolean(value))
        : [],
      streak,
      lastCompletedDayKey,
      awaitingNext: Boolean(parsed.awaitingNext),
      lastAnswer: typeof parsed.lastAnswer === "string" ? parsed.lastAnswer : null,
    }
  } catch {
    return empty(today)
  }
}

export function writeDailySixProgress(progress: DailySixProgress) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

/** Record the answer for the current word; do not advance yet. */
export function recordDailyAnswer(
  progress: DailySixProgress,
  correct: boolean,
  lastAnswer: string,
): DailySixProgress {
  if (progress.awaitingNext || progress.completed) return progress
  if (progress.results.length !== progress.index) return progress

  const next: DailySixProgress = {
    ...progress,
    score: progress.score + (correct ? 1 : 0),
    results: [...progress.results, correct],
    awaitingNext: true,
    lastAnswer,
  }
  writeDailySixProgress(next)
  return next
}

/** Move to the next word or mark the day complete. */
export function advanceDailyProgress(
  progress: DailySixProgress,
): DailySixProgress {
  if (!progress.awaitingNext || progress.completed) return progress

  const nextIndex = progress.index + 1
  const completed = nextIndex >= 6

  let streak = progress.streak
  let lastCompletedDayKey = progress.lastCompletedDayKey

  if (completed) {
    const yesterday = previousUtcDayKey(progress.dayKey)
    if (progress.lastCompletedDayKey === progress.dayKey) {
      streak = progress.streak
    } else if (progress.lastCompletedDayKey === yesterday) {
      streak = progress.streak + 1
    } else {
      streak = 1
    }
    lastCompletedDayKey = progress.dayKey
  }

  const next: DailySixProgress = {
    ...progress,
    index: completed ? 6 : nextIndex,
    completed,
    awaitingNext: false,
    lastAnswer: null,
    streak,
    lastCompletedDayKey,
  }
  writeDailySixProgress(next)
  return next
}
