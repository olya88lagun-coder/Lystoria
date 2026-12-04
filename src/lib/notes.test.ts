import { expect, it } from "vitest"
import { editNote, trashNote, restoreNote, selectNotes, noteHref } from "./notes"
import { normalizeAppState, defaultState } from "./storage"
import type { Note } from "./types"
const note: Note = { id: "test-one", workId: "master-and-margarita", bookmark: { kind: "chapter", index: 1, label: "Глава 1" }, text: "Цитата\n\nМоя мысль: всё ещё важно", createdAt: "2026-12-01T10:00:00Z" }
it("edits text without moving a quote to another work or chapter", () => {
  const edited = editNote([note], note.id, "Новая мысль", "2026-12-04T10:00:00Z")[0]
  expect(edited).toEqual({ ...note, text: "Новая мысль", updatedAt: "2026-12-04T10:00:00Z" })
  expect(editNote([note], note.id, "   ", "now")).toEqual([note])
})
it("persists reversible trash and excludes it from active results", () => {
  const deleted = trashNote([note], note.id, "2026-12-04T11:00:00Z")
  expect(selectNotes(deleted)).toEqual([])
  expect(selectNotes(deleted, { trash: true })).toHaveLength(1)
  const saved = normalizeAppState({ ...defaultState, notes: deleted }).notes
  expect(saved[0].deletedAt).toBe("2026-12-04T11:00:00Z")
  expect(restoreNote(saved, note.id)[0].deletedAt).toBeUndefined()
})
it("searches text, work title and bookmark with ё/е matching", () => {
  expect(selectNotes([note], { query: "все еще" })).toHaveLength(1)
  expect(selectNotes([note], { query: "Маргарита" })).toHaveLength(1)
  expect(selectNotes([note], { query: "Глава 1" })).toHaveLength(1)
  expect(selectNotes([note], { workId: "chernobyl" })).toEqual([])
})
it("sorts updated notes first and builds work-specific deep links", () => {
  const other = { ...note, id: "test-two", createdAt: "2026-12-03T10:00:00Z" }
  expect(selectNotes(editNote([note, other], note.id, "Обновлено", "2026-12-04T10:00:00Z"))[0].id).toBe(note.id)
  expect(noteHref(note)).toBe("/work/master-and-margarita?tab=records#note-test-one")
  expect(noteHref({ ...note, workId: "chernobyl" })).toBe("/work/chernobyl?tab=diary#note-test-one")
})
