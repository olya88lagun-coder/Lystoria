import { expect, it, vi } from "vitest"
import type { Bookmark } from "../types"
import { readingEditions } from "../reading-editions"
import { littlePrinceWorld as world } from "./little-prince"
import { littlePrinceEducation } from "./little-prince-education"
import { littlePrinceQuiz } from "./little-prince-quiz"

vi.mock("server-only", () => ({}))

function chapter(mark?: Bookmark) {
  if (mark?.kind !== "chapter") throw new Error("Expected a chapter bookmark")
  return mark.index
}

it("keeps the prince's encounters and art in chapter order", () => {
  const chapters = Array.from({ length: 27 }, (_, i) => i + 1)
  expect(world.chapterGuides?.map(g => g.index)).toEqual(chapters)
  expect(world.timeline.map(e => chapter(e.unlockedAt))).toEqual(chapters)
  for (const event of world.timeline) {
    for (const id of event.placeIds ?? []) {
      expect(chapter(world.places.find(p => p.id === id)?.unlockedAt)).toBeLessThanOrEqual(chapter(event.unlockedAt))
    }
  }
  expect(readingEditions["little-prince"].chapterCovers.map(c => c.index)).toEqual([2, 8, 9, 10, 21, 25])
})

it("keeps personal responses ungraded and varies the answer positions", () => {
  expect(littlePrinceQuiz.filter(q => q.kind === "reflection")).toHaveLength(2)
  expect(new Set(littlePrinceEducation.quiz?.questions.map(q => q.correctIndex)).size).toBe(3)
})
