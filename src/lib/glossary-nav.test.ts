import { describe, expect, it } from "vitest"
import {
  filterGlossaryEntries,
  glossaryAlphabetLetters,
  glossaryInitialLetters,
} from "@/lib/glossary-nav"
import type { GlossaryEntry } from "@/lib/classic-education"

const sample: GlossaryEntry[] = [
  {
    id: "bolivar",
    term: "Боливар",
    meaning: "Широкополая шляпа",
    context: "Туалет Онегина",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  {
    id: "breget",
    term: "Брегет",
    meaning: "Карманные часы",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  {
    id: "khandra",
    term: "Хандра",
    meaning: "Тоска без ясной причины",
    whyItMatters: "Визитная карточка героя",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  {
    id: "pharaoh",
    term: "Фараон",
    meaning: "Карточная игра",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
]

describe("glossary-nav", () => {
  it("filters by term, meaning, and context without regard to case", () => {
    expect(filterGlossaryEntries(sample, { query: "боливар" }).map((e) => e.id)).toEqual([
      "bolivar",
    ])
    expect(filterGlossaryEntries(sample, { query: "ЧАСЫ" }).map((e) => e.id)).toEqual([
      "breget",
    ])
    expect(filterGlossaryEntries(sample, { query: "туалет" }).map((e) => e.id)).toEqual([
      "bolivar",
    ])
  })

  it("filters by first letter of the term", () => {
    expect(filterGlossaryEntries(sample, { letter: "Б" }).map((e) => e.id)).toEqual([
      "bolivar",
      "breget",
    ])
  })

  it("combines query and letter with AND", () => {
    expect(
      filterGlossaryEntries(sample, { query: "шляпа", letter: "Б" }).map((e) => e.id)
    ).toEqual(["bolivar"])
    expect(
      filterGlossaryEntries(sample, { query: "шляпа", letter: "Х" })
    ).toEqual([])
  })

  it("lists only letters that appear in the given entries, in alphabet order", () => {
    expect(glossaryInitialLetters(sample)).toEqual(["Б", "Ф", "Х"])
  })

  it("exposes the full Russian alphabet for the nav row", () => {
    expect(glossaryAlphabetLetters).toHaveLength(33)
    expect(glossaryAlphabetLetters[0]).toBe("А")
    expect(glossaryAlphabetLetters.at(-1)).toBe("Я")
  })
})
