import { describe, expect, it } from "vitest"
import { WORD_GAME_WORDS, wordOfTheDay } from "./word-game-words"

describe("word-game-words", () => {
  it("keeps a playable deck with unique headwords", () => {
    expect(WORD_GAME_WORDS.length).toBe(100)
    const words = WORD_GAME_WORDS.map((entry) => entry.word)
    expect(new Set(words).size).toBe(words.length)
    for (const entry of WORD_GAME_WORDS) {
      expect(entry.distractors).toHaveLength(3)
      expect(new Set([entry.meaning, ...entry.distractors]).size).toBe(4)
      for (const meaning of entry.distractors) {
        expect(WORD_GAME_WORDS.filter(item => item.meaning === meaning)).toHaveLength(1)
      }
      expect(entry.meaning.length).toBeGreaterThan(8)
      expect(entry.origin.length).toBeGreaterThan(8)
    }
  })

  it("picks a stable word of the day for a calendar date", () => {
    const a = wordOfTheDay(new Date("2026-12-03T12:00:00Z"))
    const b = wordOfTheDay(new Date("2026-12-03T23:59:00Z"))
    const c = wordOfTheDay(new Date("2026-12-04T01:00:00Z"))
    expect(a.word).toBe(b.word)
    expect(c.word).not.toBe(a.word)
  })
}
)
