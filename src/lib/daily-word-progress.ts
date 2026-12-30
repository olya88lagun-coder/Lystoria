import { dailySixWords, utcDayKey } from "./word-game-words"

export const DAILY_SIX_KEY = "listoria.daily-six-words.v1"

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
    const raw = window.localStorage.getItem(DAILY_SIX_KEY)
    if (!raw) return empty(today)
    const parsed = JSON.parse(raw) as Partial<DailySixProgress>
    const last = parsed.lastCompletedDayKey
    const recent = last === today || last === previousUtcDayKey(today)
    const streak = recent && Number.isSafeInteger(parsed.streak) && parsed.streak! > 0 ? parsed.streak! : 0
    const start = empty(today, streak, recent ? last! : null)
    if (parsed.dayKey !== today) return start

    // A half-written or old record must never leave the Next button unreachable.
    const results = parsed.results
    if (!Array.isArray(results) || results.length > 6 || results.some(item => typeof item !== "boolean")) return start
    const completed = results.length === 6 && parsed.completed === true
    const words = dailySixWords(now)
    const word = words[results.length - 1]
    const answer = parsed.lastAnswer
    const pending = !completed && parsed.awaitingNext && word && typeof answer === "string" &&
      [word.meaning, ...word.distractors].includes(answer)
    if (results.length === 6 && !completed && !pending) return start
    return {
      ...start,
      index: results.length - (pending ? 1 : 0),
      completed,
      results,
      score: results.filter(Boolean).length,
      awaitingNext: !!pending,
      lastAnswer: pending ? answer : null,
    }
  } catch {
    return empty(today)
  }
}

export function writeDailySixProgress(progress: DailySixProgress) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(DAILY_SIX_KEY, JSON.stringify(progress))
}

/** Record the answer for the current word; do not advance yet. */
export function recordDailyAnswer(
  progress: DailySixProgress,
  correct: boolean,
  lastAnswer: string,
  persist = writeDailySixProgress,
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
  persist(next)
  return next
}

/** Move to the next word or mark the day complete. */
export function advanceDailyProgress(
  progress: DailySixProgress,
  persist = writeDailySixProgress,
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
  persist(next)
  return next
}
