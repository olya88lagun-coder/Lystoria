import { expect, it } from "vitest"
import { canRemovePlannedBook, removePlannedBook, statusForChapter } from "./book-shelf"
import { roomShelf } from "./room-shelf"
import { defaultState, defaultWorkProgress } from "./storage"
import type { AppState, WorkProgress } from "./types"

const id = "east-of-eden"
const plan = defaultWorkProgress(id)
const other = defaultWorkProgress("little-prince")
const initial: AppState = { ...defaultState, progress: { [id]: plan, [other.workId]: other } }

it("keeps the shelf in sync on completion, rewind and return to the start", () => {
  for (const [index, label] of [[55, "Прочитано"], [22, "Глава 22"], [0, "В планах"]] as const) {
    const item: WorkProgress = {
      ...plan,
      bookmark: { kind: "chapter", index, label: `Глава ${index}` },
      status: statusForChapter(index, 55),
    }
    expect(roomShelf({ ...initial, progress: { [id]: item } })[0].position).toBe(label)
  }
})

it("removes only an empty plan and leaves the original state intact", () => {
  expect(canRemovePlannedBook(initial, id)).toBe(true)
  const next = removePlannedBook(initial, id)
  expect(next.progress).toEqual({ [other.workId]: other })
  expect(initial.progress[id]).toBe(plan)
  expect(removePlannedBook(next, id)).toBe(next)
})

it("rechecks activity before removing a plan", () => {
  const saved = { id: "1", workId: id, bookmark: plan.bookmark, createdAt: "2026-12-29T00:00:00Z" }
  const states: AppState[] = [
    { ...initial, notes: [{ ...saved, text: "Долина Салинас" }] },
    { ...initial, chats: [{ ...saved, role: "user", content: "Кто такой Ли?" }] },
  ]
  const changes: Partial<WorkProgress>[] = [
    { bookmark: { kind: "chapter", index: 1, label: "Глава 1" } },
    { status: "finished" }, { status: "in_progress" }, { liked: true }, { rating: 4 },
    { letter: { chapter: 1, text: "К финалу" } },
  ]
  for (const patch of changes) states.push({ ...initial, progress: { [id]: { ...plan, ...patch } } })
  for (const state of states) expect(removePlannedBook(state, id)).toBe(state)
})
