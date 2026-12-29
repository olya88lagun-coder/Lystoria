import { describe, expect, it } from "vitest"
import { harryCompletedBookmark } from "./harry-potter-workspace"
import { chapters } from "./reading-progress"
import { discoveries } from "./reading-details"
import { atFinalPage, filmSeen, meetingRead, potterBook, potterFilm, savedMark } from "./second-look"

const mark = (index: number) => ({ kind: "chapter" as const, index, label: "" })

describe("second look", () => {
  it("has three distinct readings for every book, including the appendix and epilogues", () => {
    expect(Object.keys(discoveries).sort()).toEqual(Object.keys(chapters).sort())
    for (const [id, last] of Object.entries(chapters)) {
      expect(new Set(discoveries[id].map(d => d.question)).size).toBe(3)
      expect(atFinalPage(id, mark(last - 1))).toBe(false)
      expect(atFinalPage(id, mark(last))).toBe(true)
      expect(atFinalPage(id, mark(last + 1))).toBe(false)
    }
  })

  it("does not infer a boundary from a shelf label or a mark for another work", () => {
    const progress = { workId: potterBook, bookmark: mark(17) }
    expect(savedMark(potterBook, { ...progress, status: "want" })).toBeUndefined()
    expect(savedMark(potterBook, { ...progress, workId: "jane-eyre" })).toBeUndefined()
    expect(atFinalPage(potterBook, savedMark(potterBook, { ...progress, status: "finished", bookmark: mark(5) }))).toBe(false)
    expect(atFinalPage("constructor", mark(1))).toBe(false)
  })

  it("requires the train chapter and a confirmed viewing", () => {
    expect(meetingRead(mark(6))).toBe(true)
    expect(meetingRead(mark(17))).toBe(true)
    for (const n of [0, 5, 6.5, 18]) expect(meetingRead(mark(n))).toBe(false)
    const bookmark = harryCompletedBookmark()
    const progress = { workId: potterFilm, bookmark }
    expect(filmSeen(savedMark(potterFilm, { ...progress, status: "in_progress" }))).toBe(false)
    expect(filmSeen(savedMark(potterFilm, { ...progress, status: "finished" }))).toBe(true)
    expect(filmSeen({ kind: "timecode", seconds: 152 * 60, label: "02:32:00" })).toBe(false)
    expect(filmSeen({ kind: "timecode", seconds: 151 * 60, label: "Фильм просмотрен" })).toBe(false)
  })
})
