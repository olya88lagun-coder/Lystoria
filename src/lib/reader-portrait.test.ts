import { describe, expect, it } from "vitest"
import { passport, portrait, signatures } from "./reader-portrait"
import { readPreferences } from "./reader-preferences"
import { journeyPlaces, visitedJourneys } from "./journeys"
import { normalizeAppState, serializeState } from "./storage"
import { works } from "./works"
import type { WorkProgress } from "./types"

const book = "eugene-onegin"
const film = "harry-potter-film"
const yes = () => true
function chapter(index: number, workId = book): WorkProgress {
  return { workId, status: "in_progress", bookmark: { kind: "chapter", index, label: "" } }
}

describe("literary passport", () => {
  it("covers the catalogue and only uses existing works for destinations", () => {
    expect(works.map(w => w.id).sort()).toEqual(Object.keys(signatures).sort())
    expect(new Set(Object.values(signatures).map(([cell]) => cell)).size).toBe(12)
    for (const place of journeyPlaces) {
      expect(signatures[place.workId]).toBeDefined()
      expect(place.image).toBeTruthy()
    }
  })

  it("does not award a stamp for plans or broken positions", () => {
    const bad: WorkProgress[] = [chapter(0), chapter(9), chapter(1.5), chapter(1, "jane-eyre"),
      { ...chapter(2), status: "want" }, { ...chapter(1), bookmark: { kind: "timecode", seconds: 30, label: "" } }]
    for (const saved of bad) {
      expect(passport({ progress: { [book]: saved } }, yes).entries).toHaveLength(0)
    }
    expect(visitedJourneys({ friends: { workId: "friends", bookmark: {
      kind: "episode", season: 1, episode: 25, label: "",
    } } }, yes)).toEqual([])
  })

  it("counts a shared city once, respects access and retracts a later stop", () => {
    const id = "crime-and-punishment"
    const hp = "harry-potter-book"
    const progress = { [book]: chapter(8), [id]: chapter(2, id), [hp]: chapter(5, hp) }
    const trip = passport({ progress }, yes)
    expect(trip.entries.filter(e => e.finished)).toHaveLength(1)
    expect(trip.places).toEqual(["Петербург", "Суррей", "Лондон"])
    expect(trip.countries).toEqual(["Россия", "Великобритания"])
    expect(passport({ progress }, () => false).places).toEqual([])
    progress[hp] = chapter(4, hp)
    expect(passport({ progress }, yes).places).not.toContain("Лондон")
    progress[book] = { ...chapter(1), status: "finished" }
    expect(passport({ progress }, yes).entries.some(e => e.finished)).toBe(false)
  })

  it("requires an explicit viewing and keeps the highlands beyond a London mark", () => {
    function visit(seconds: number, label = "Фильм просмотрен") {
      return passport({ progress: { [film]: { workId: film, status: "finished",
        bookmark: { kind: "timecode", seconds, label } } } }, yes)
    }
    expect(visit(2700).places).toEqual(["Лондон"])
    expect(visit(2700).entries[0].finished).toBe(false)
    expect(visit(9120, "02:32").entries[0].finished).toBe(false)
    expect(visit(9120).entries[0].finished).toBe(true)
  })
})

describe("private reader portrait", () => {
  it("starts blank and can rely on a voluntary answer alone", () => {
    expect(portrait({ progress: {} }).themes).toEqual([])
    const reader = readPreferences({ answers: { scene: "clues" } })
    const result = portrait({ progress: {}, reader })
    expect(result.themes[0].key).toBe("clues")
    expect(result.suggestions).toHaveLength(3)
    expect(result.suggestions.every(item => item.reason === "clues")).toBe(true)
  })

  it("has an individual invitation for every recommendation and never repeats a disliked work", () => {
    const seen = new Set<string>()
    for (const work of works) {
      const trait = signatures[work.id][1]
      const other = works.find(candidate => candidate.id !== work.id)!
      const reader = readPreferences({ heroes: { [other.id]: { name: "Герой", trait } } })
      const progress: Record<string, WorkProgress> = {}
      for (const item of works) {
        if (item.id === work.id) continue
        const bookmark: WorkProgress["bookmark"] = item.kind === "book" ? chapter(1).bookmark
          : item.kind === "film" ? { kind: "timecode", seconds: 1, label: "" }
          : { kind: "episode", season: 1, episode: 1, label: "" }
        progress[item.id] = { workId: item.id, status: "in_progress", bookmark }
      }
      const result = portrait({ progress, reader })
      expect(result.suggestions).toHaveLength(1)
      expect(result.suggestions[0].work.id).toBe(work.id)
      expect(result.suggestions[0].invitation).toBeTruthy()
      seen.add(result.suggestions[0].invitation)
      progress[work.id] = { ...chapter(0, work.id), status: "want", rating: 1 }
      expect(portrait({ progress, reader }).suggestions).toEqual([])
    }
    expect(seen.size).toBe(works.length)
  })

  it("explains a favorite, excludes already started works and ignores low ratings", () => {
    const reader = readPreferences({ heroes: { [book]: { name: "Татьяна", trait: "voice" } } })
    const progress = { [book]: chapter(8) }
    const result = portrait({ progress, reader })
    expect(result.themes[0].sources[0]).toContain("Татьяна")
    expect(result.suggestions.some(item => item.work.id === book)).toBe(false)
    expect(portrait({ progress: { [book]: { ...chapter(8), rating: 1 } } }).themes).toEqual([])
    expect(portrait({ progress: {}, reader }).themes).toEqual([])
  })

  it("preserves older data, drops invalid input and persists only allowed answers", () => {
    const progress = { [book]: chapter(3) }
    const old = normalizeAppState({ progress })
    expect(old.reader).toBeUndefined()
    const state = normalizeAppState({ ...old, reader: {
      heroes: { [book]: { name: "  Татьяна ", trait: "bogus" }, unknown: { name: "A" }, friends: { name: "x".repeat(61) } },
      answers: { character: "voice", scene: "voice", fake: "clues" },
    } })
    expect(state.reader).toEqual({ heroes: { [book]: { name: "Татьяна" } }, answers: { character: "voice" } })
    const saved = normalizeAppState(JSON.parse(serializeState(state)))
    expect(saved.reader).toEqual(state.reader)
    expect(saved.progress).toEqual(old.progress)
  })
})
