import { describe, expect, it } from "vitest"
import { defaultState } from "./storage"
import { works, getWork } from "./works"
import { readerReturn } from "./reader-return"
import { foxWelcome, waitingBook } from "./fox-welcome"
import { storyAtmosphere } from "./story-atmosphere"
import type { AppState, WorkProgress } from "./types"

const id = "eugene-onegin"
const book = getWork(id)!
const now = Date.parse("2026-12-30T12:00:00Z")
const old = "2026-12-23T12:00:00Z"
const recent = "2026-12-29T12:00:00Z"
const mark = (index: number) => ({ kind: "chapter" as const, index, label: "Глава " + index })
const saved: WorkProgress = { workId: id, status: "in_progress", lastActiveAt: old, bookmark: mark(3) }
const state: AppState = { ...defaultState, progress: { [id]: saved } }

describe("Fox at the reader's bookmark", () => {
  it("gives each published story a distinct setting and prompt", () => {
    const scenes = works.map(work => storyAtmosphere(work)!)
    for (const scene of scenes) {
      expect(scene.image).toBeTruthy()
      expect(scene.pace).toBeGreaterThan(0)
      expect(scene.question).toMatch(/\?$/)
    }
    expect(new Set(scenes.map(s => s.title)).size).toBe(works.length)
    expect(new Set(scenes.map(s => s.question)).size).toBe(works.length)
  })

  it("keeps the latest story first and finds an older, unfinished book after a week", () => {
    const film = "the-prestige"
    const shelf: AppState = { ...state, progress: { ...state.progress,
      [film]: { workId: film, status: "in_progress", lastActiveAt: recent,
        bookmark: { kind: "timecode", seconds: 80, label: "1:20" } },
    } }
    expect(waitingBook(shelf, now - 1)).toBeUndefined()
    expect(waitingBook(shelf, now)).toBe(book)
    expect(readerReturn(shelf)?.work.id).toBe(film)
    expect(foxWelcome(book, state, "?", waitingBook(shelf, now)).pose).toBe("found")
    expect(foxWelcome(book, defaultState, "?").pose).toBe("welcome")
    expect(foxWelcome(book, state, "?").pose).toBe("reading")
  })

  it("respects notes, chats, trash, missing dates, plans and final chapters", () => {
    const item = { id: "a", workId: id, bookmark: mark(2), createdAt: recent }
    const note = { ...item, text: "private" }
    expect(waitingBook({ ...state, notes: [note] }, now)).toBeUndefined()
    expect(waitingBook({ ...state, notes: [{ ...note, deletedAt: recent }] }, now)).toBe(book)
    expect(waitingBook({ ...state, chats: [{ ...item, role: "user", content: "private" }] }, now)).toBeUndefined()
    for (const change of [{ status: "want" }, { status: "finished" }, { bookmark: mark(8) },
      { bookmark: mark(0) }, { lastActiveAt: null }] as Partial<WorkProgress>[]) {
      expect(waitingBook({ ...state, progress: { [id]: { ...saved, ...change } } }, now)).toBeUndefined()
    }
  })

  it("never quotes a letter or hints at the ending after rewinding a book", () => {
    const letter = { chapter: 2, text: "PRIVATE" }
    const progress = { ...saved, bookmark: mark(8), letter }
    const voice = (bookmark: WorkProgress["bookmark"]) => foxWelcome(book, {
      ...state, progress: { [id]: { ...progress, bookmark } },
    }, "Вопрос?")
    expect(voice(mark(8)).pose).toBe("letter")
    expect(voice(mark(8)).line).not.toContain(letter.text)
    expect(voice(mark(3))).toMatchObject({ pose: "reading", line: "Вопрос?" })
    expect(foxWelcome(book, { ...state, progress: { [id]: { ...saved, bookmark: mark(8) } } }, "?").line)
      .toContain("Татьяне")
  })

  it("returns to a finished film when no story is active and never resumes a plan", () => {
    const film = getWork("the-prestige")!
    const finished: WorkProgress = { workId: film.id, status: "finished", lastActiveAt: old,
      bookmark: { kind: "timecode", seconds: 7800, label: "Фильм просмотрен" } }
    const shelf: AppState = { ...state, progress: {
      [id]: { ...saved, status: "want", lastActiveAt: recent }, [film.id]: finished,
    } }
    expect(readerReturn(shelf)?.href).toBe("/work/the-prestige?tab=world#watch-sections")
    expect(foxWelcome(film, shelf, "?").label).toBe("После титров")
  })

  it("changes the anthology location with its saved season", () => {
    const work = getWork("true-detective")!
    const second = { workId: work.id, bookmark: { kind: "episode" as const, episode: 1, season: 2, label: "S02E01" } }
    expect(storyAtmosphere(work)?.image).toContain("s1-hero")
    expect(storyAtmosphere(work, second)?.image).toContain("s2-hero")
    expect(storyAtmosphere(work, second)?.title).toContain("Калифорнийское")
  })
})
