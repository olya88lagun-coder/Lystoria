import { describe, expect, it } from "vitest"
import { familiarScene, gameStories, roundSize, storyRound } from "./game-stories"
import { WORD_GAME_WORDS } from "./word-game-words"
import type { WorkProgress } from "./types"
import { works } from "./works"

const book = "dead-souls"
const film = "shutter-island"
const open = () => true
const read: WorkProgress = {
  workId: book, status: "in_progress", bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
}
function watched(minutes: number): WorkProgress {
  return { workId: film, status: "in_progress", bookmark: { kind: "timecode", seconds: minutes * 60, label: "" } }
}

describe("story clues", () => {
  it("covers the catalogue with three separate clues and real dictionary terms", () => {
    expect(gameStories.map(s => s.id).sort()).toEqual(works.map(w => w.id).sort())
    const dictionary = new Set(WORD_GAME_WORDS.map(w => w.word))
    expect(new Set(gameStories.flatMap(s => s.clues)).size).toBe(3 * works.length)
    for (const card of gameStories) {
      expect(card.work.coverSrc).toBeTruthy()
      expect(card.clues).toHaveLength(3)
      expect(dictionary.has(card.term)).toBe(true)
      expect(card.prompt.endsWith("?")).toBe(true)
    }
  })

  it("offers five distinct works in mixed formats with one unambiguous choice each", () => {
    let previous: string[] = []
    for (const random of [() => 0, () => 0.5, () => 0.999]) {
      const round = storyRound(previous, random)
      expect(round).toHaveLength(roundSize)
      expect(new Set(round.map(s => s.card.work.kind)).size).toBe(3)
      expect(new Set(round.map(s => s.card.id)).size).toBe(roundSize)
      for (const { card, options } of round) {
        expect(previous).not.toContain(card.id)
        expect(options.filter(w => w.id === card.id)).toHaveLength(1)
        expect(options.every(w => w.kind === card.work.kind)).toBe(true)
        expect(new Set(options.map(w => w.title)).size).toBe(3)
      }
      previous = round.map(s => s.card.id)
    }
  })
})

describe("the scene after six words", () => {
  it("prefers exact matches and labels a fallback as a different word", () => {
    const progress = { [film]: watched(30), [book]: read }
    const choice = familiarScene(progress, open, ["Сатира"], 1)
    expect(choice?.matched).toBe(true)
    expect(choice?.card.id).toBe(book)
    expect(familiarScene(progress, open, ["Сонет"], 3)?.matched).toBe(false)
  })

  it("respects the current bookmark, including after rollback, and checks access", () => {
    expect(familiarScene({}, open, [], 1)).toBeNull()
    expect(familiarScene({ [film]: watched(12) }, open, [], 1)?.card.id).toBe(film)
    expect(familiarScene({ [film]: watched(11) }, open, [], 1)).toBeNull()
    expect(familiarScene({ [book]: read }, () => false, [], 1)).toBeNull()
    expect(familiarScene({ [book]: { ...read, status: "want" } }, open, [], 1)).toBeNull()
    expect(familiarScene({ [book]: watched(90) }, open, [], 1)).toBeNull()
    const friends: WorkProgress = { workId: "friends", bookmark: { kind: "episode", season: 1, episode: 1, label: "" } }
    expect(familiarScene({ friends }, open, [], 0)?.card.id).toBe("friends")
  })
})
