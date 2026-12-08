import { describe, expect, it } from "vitest"
import {
  filterGlossaryEntries,
  glossaryAlphabetLetters,
  glossaryInitialLetters,
  GLOSSARY_PAGE_SIZE,
  paginateGlossary,
} from "@/lib/glossary-nav"
import type { GlossaryEntry } from "@/lib/classic-education"

const sample: GlossaryEntry[] = [
  {
    id: "bolivar",
    term: "Боливар",
    meaning: "Широкополая шляпа",
    theme: "society",
    context: "Туалет Онегина",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  {
    id: "breget",
    term: "Брегет",
    meaning: "Карманные часы",
    theme: "society",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  {
    id: "khandra",
    term: "Хандра",
    meaning: "Тоска без ясной причины",
    theme: "society",
    whyItMatters: "Визитная карточка героя",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  {
    id: "strofa",
    term: "Строфа",
    meaning: "Форма стиха",
    theme: "poetics",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  {
    id: "duel",
    term: "Дуэль",
    meaning: "Поединок",
    theme: "duel",
    unlockedAt: { kind: "chapter", index: 6, label: "Глава 6" },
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

  it("filters by theme and combines with letter", () => {
    expect(filterGlossaryEntries(sample, { theme: "poetics" }).map((e) => e.id)).toEqual([
      "strofa",
    ])
    expect(
      filterGlossaryEntries(sample, { theme: "society", letter: "Б" }).map((e) => e.id)
    ).toEqual(["bolivar", "breget"])
  })

  it("combines query and letter with AND", () => {
    expect(
      filterGlossaryEntries(sample, { query: "шляпа", letter: "Б" }).map((e) => e.id)
    ).toEqual(["bolivar"])
    expect(filterGlossaryEntries(sample, { query: "шляпа", letter: "Х" })).toEqual([])
  })

  it("lists only letters that appear in the given entries, in alphabet order", () => {
    expect(glossaryInitialLetters(sample)).toEqual(["Б", "Д", "С", "Х"])
  })

  it("exposes the full Russian alphabet for the nav row", () => {
    expect(glossaryAlphabetLetters).toHaveLength(33)
    expect(glossaryAlphabetLetters[0]).toBe("А")
    expect(glossaryAlphabetLetters.at(-1)).toBe("Я")
  })

  it("paginates with remaining count", () => {
    const long = Array.from({ length: 20 }, (_, i) => sample[i % sample.length])
    const page = paginateGlossary(long, GLOSSARY_PAGE_SIZE)
    expect(page.visible).toHaveLength(12)
    expect(page.remaining).toBe(8)
  })
})
