import { expect, it } from "vitest"
import { filmTimeBookmark, filmViewingProgress } from "./film-viewing"
import { buildWorldPayload } from "./world-payload"

it("accepts player hours and minutes without asking for seconds", () => {
  expect(filmTimeBookmark(1, 25)).toEqual({ kind: "timecode", seconds: 5100, label: "На 1 ч 25 мин" })
  expect(filmTimeBookmark(0, 0)?.kind).toBe("timecode")
  for (const [hours, minutes] of [[-1, 0], [1, 60], [1.5, 0], [8, 1], [NaN, 0]]) expect(filmTimeBookmark(hours, minutes)).toBeNull()
})

it("marks the film watched without time entry and opens its curated materials", () => {
  const progress = filmViewingProgress({ kind: "timecode", seconds: 0, label: "Начало" }, true, 152)
  expect(progress.status).toBe("finished")
  const payload = buildWorldPayload("harry-potter-film", progress.bookmark, { "harry-potter-film": { access: "owned", source: "test" } })
  expect(payload.unlocked.characters.length).toBe(payload.totals.characters)
  expect(payload.unlocked.places.length).toBe(payload.totals.places)
})

it("preserves an existing later bookmark and allows returning to viewing", () => {
  const existing = { kind: "timecode" as const, seconds: 11111, label: "" }
  expect(filmViewingProgress(existing, true, 152).bookmark).toMatchObject({ seconds: 11111 })
  const continued = filmViewingProgress(filmTimeBookmark(0, 25)!, false, 152)
  expect(continued.status).toBe("in_progress")
  expect(continued.bookmark).toMatchObject({ kind: "timecode", seconds: 1500 })
})
