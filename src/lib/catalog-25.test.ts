import { expect, it } from "vitest"
import { works, getWork } from "./works"
import { catalogEntries, liveClosedWorldIds } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { getStoryGuide } from "./story-guides"
import { readingProgress } from "./reading-progress"

it("contains the approved works with separate book and screen editions", () => {
  expect(works).toHaveLength(31)
  expect(new Set(works.map(w => w.id)).size).toBe(31)
  expect(works.filter(w => w.kind === "book")).toHaveLength(15)
  expect(works.filter(w => w.kind === "film")).toHaveLength(10)
  expect(works.filter(w => w.kind === "series")).toHaveLength(6)
  expect(filterCatalog(catalogEntries(), { query: "гарри поттер", kind: "book" }).map(e => e.workId)).toEqual(["harry-potter-book"])
  expect(filterCatalog(catalogEntries(), { query: "гарри поттер", kind: "film" }).map(e => e.workId)).toEqual(["harry-potter-film"])
  expect(getWork("dark")?.year).toBe(2017)
})

it("offers prepared material for every work and only the explicitly curated book worlds", () => {
  expect([...liveClosedWorldIds()].sort()).toEqual(["anna-karenina", "arrival", "beartown", "chernobyl", "crime-and-punishment", "dead-poets-society", "dead-souls", "east-of-eden", "eugene-onegin", "flowers-for-algernon", "friends", "harry-potter-book", "harry-potter-film", "hero-of-our-time", "jane-eyre", "little-prince", "master-and-margarita", "nineteen-eighty-four", "pride-and-prejudice", "severance", "shawshank-redemption", "shutter-island", "stalker", "the-prestige", "true-detective", "truman-show", "war-and-peace"])
  for (const work of works.filter(w => !w.hasWorld)) {
    const guide = getStoryGuide(work.id)
    expect(guide, work.id).toBeDefined()
    expect(guide?.themes).toHaveLength(3)
    expect(guide?.questions).toHaveLength(3)
    expect(guide?.characters.length).toBeGreaterThan(0)
    expect(guide?.sources.every(s => s.url.startsWith("https://"))).toBe(true)
    expect(catalogEntries().find(e => e.workId === work.id)?.level).toBe(["dark", "inception", "interstellar", "sherlock"].includes(work.id) ? "world" : "guide")
  }
})

it("calculates film progress from each film's public runtime", () => {
  const films = works.filter(w => w.kind === "film" && w.durationMinutes)
  expect(films).toHaveLength(10)
  for (const film of films) {
    const seconds = film.durationMinutes! * 60
    expect(readingProgress(film.id, { kind: "timecode", seconds: seconds / 2, label: "" }).percent).toBe(50)
    expect(readingProgress(film.id, { kind: "timecode", seconds: seconds + 60, label: "" }).percent).toBe(100)
  }
})
