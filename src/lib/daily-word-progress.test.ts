import { beforeEach, describe, expect, it } from "vitest"
import {
  DAILY_SIX_KEY,
  advanceDailyProgress,
  readDailySixProgress,
  recordDailyAnswer,
} from "./daily-word-progress"
import { dailySixWords, utcDayKey } from "./word-game-words"

function installMemoryLocalStorage() {
  const map = new Map<string, string>()
  const localStorage = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
    removeItem: (key: string) => {
      map.delete(key)
    },
    clear: () => {
      map.clear()
    },
  }
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage },
  })
}

describe("dailySixWords", () => {
  it("returns six unique words stable for a day", () => {
    const a = dailySixWords(new Date("2026-12-03T10:00:00Z"))
    const b = dailySixWords(new Date("2026-12-03T22:00:00Z"))
    const c = dailySixWords(new Date("2026-12-04T01:00:00Z"))
    expect(a).toHaveLength(6)
    expect(new Set(a.map((w) => w.word)).size).toBe(6)
    expect(a.map((w) => w.word)).toEqual(b.map((w) => w.word))
    expect(a.map((w) => w.word)).not.toEqual(c.map((w) => w.word))
  })
})

describe("daily-word-progress", () => {
  beforeEach(() => {
    installMemoryLocalStorage()
  })

  it("records answers then advances, and builds a streak across days", () => {
    const day = new Date("2026-12-03T12:00:00Z")
    let progress = readDailySixProgress(day)
    expect(progress.dayKey).toBe(utcDayKey(day))

    for (let i = 0; i < 6; i += 1) {
      progress = recordDailyAnswer(progress, true, `ans-${i}`)
      expect(progress.awaitingNext).toBe(true)
      progress = advanceDailyProgress(progress)
    }
    expect(progress.completed).toBe(true)
    expect(progress.score).toBe(6)
    expect(progress.streak).toBe(1)

    const nextMorning = new Date("2026-12-04T08:00:00Z")
    let next = readDailySixProgress(nextMorning)
    expect(next.completed).toBe(false)
    expect(next.streak).toBe(1)
    for (let i = 0; i < 6; i += 1) {
      next = recordDailyAnswer(next, i % 2 === 0, `n-${i}`)
      next = advanceDailyProgress(next)
    }
    expect(next.streak).toBe(2)
    expect(next.score).toBe(3)
  })

  it("keeps the last answer until Next, even when reloading the sixth word", () => {
    const day = new Date("2026-12-30T21:00:00Z")
    let progress = readDailySixProgress(day)
    for (const entry of dailySixWords(day)) {
      const saved = recordDailyAnswer(progress, true, entry.meaning)
      expect(recordDailyAnswer(saved, false, entry.distractors[0])).toBe(saved)
      expect(readDailySixProgress(day)).toEqual(saved)
      progress = advanceDailyProgress(saved)
    }
    expect(readDailySixProgress(day)).toEqual(progress)
    expect(advanceDailyProgress(progress)).toBe(progress)
    expect(readDailySixProgress(new Date("2027-01-01T00:01:00Z")).streak).toBe(0)
  })

  it("recovers from invalid indexes, missing answers, and broken results", () => {
    const day = new Date("2026-12-30T10:00:00Z")
    function load(overrides: object) {
      window.localStorage.setItem(DAILY_SIX_KEY, JSON.stringify({ dayKey: utcDayKey(day), ...overrides }))
      return readDailySixProgress(day)
    }
    expect(load({ awaitingNext: true, results: [false], lastAnswer: "Вариант из старой версии" }))
      .toMatchObject({ index: 0, awaitingNext: true, score: 0 })
    expect(load({ index: -2, results: [] }).index).toBe(0)
    expect(load({ index: 7, results: ["no"] }).index).toBe(0)
    const recovered = load({ index: 0, awaitingNext: true, results: [true] })
    expect(recovered.index).toBe(1)
    expect(recovered.awaitingNext).toBe(false)
    expect(recovered.score).toBe(1)
  })
})
