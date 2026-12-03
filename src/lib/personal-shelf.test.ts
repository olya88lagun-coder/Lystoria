import { describe, expect, it } from "vitest"
import { personalShelf, resumeWork } from "./personal-shelf"
import { defaultState, defaultWorkProgress } from "./storage"
import type { AppState } from "./types"

describe("personal shelf", () => {
  it("never invents a shelf or continuation for a new visitor", () => {
    expect(personalShelf(defaultState)).toEqual([])
    expect(resumeWork(defaultState)).toBeUndefined()
  })

  it("includes a work with a personal note even without progress", () => {
    const state: AppState = { ...defaultState, notes: [{
      id: "note", workId: "little-prince", text: "Моя мысль",
      bookmark: { kind: "chapter", index: 0, label: "Начало" },
      createdAt: "2026-12-03T10:00:00Z",
    }] }
    expect(personalShelf(state).map(work => work.id)).toEqual(["little-prince"])
    expect(resumeWork(state)).toBeUndefined()
  })

  it("continues the most recently active unfinished work, ignoring unknown IDs", () => {
    const state: AppState = { ...defaultState, progress: {
      "master-and-margarita": { ...defaultWorkProgress("master-and-margarita"), status: "in_progress", lastActiveAt: "2026-12-01T10:00:00Z" },
      "little-prince": { ...defaultWorkProgress("little-prince"), status: "in_progress", lastActiveAt: "2026-12-02T10:00:00Z" },
      "friends": { ...defaultWorkProgress("friends"), status: "finished", lastActiveAt: "2026-12-03T10:00:00Z" },
      "unknown": { ...defaultWorkProgress("unknown"), status: "in_progress", lastActiveAt: "2026-12-04T10:00:00Z" },
    } }
    expect(resumeWork(state)?.id).toBe("little-prince")
    expect(personalShelf(state).map(work => work.id)).toEqual(["friends", "little-prince", "master-and-margarita"])
  })

  it("supports older bookmarks without status but never resumes a finished work", () => {
    const state: AppState = { ...defaultState, progress: {
      "little-prince": { workId: "little-prince", bookmark: { kind: "chapter", index: 3, label: "Глава 3" } },
      "friends": { ...defaultWorkProgress("friends"), status: "finished", bookmark: { kind: "episode", season: 1, episode: 4, label: "S01E04" } },
    } }
    expect(resumeWork(state)?.id).toBe("little-prince")
  })
})
