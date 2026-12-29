import { describe, expect, it } from "vitest"
import { getAuthorForWork, authorBooks, authors } from "./authors"
import { getBookOrigin } from "./book-origins"
import { works } from "./works"

describe("Редакционные материалы о книгах", () => {
  it("связывает каждую представленную книгу с одним автором и источниками", () => {
    for (const work of works) {
      if (work.kind !== "book") {
        expect(getBookOrigin(work.id)).toBeUndefined()
        continue
      }
      const author = getAuthorForWork(work.id)!
      expect(authors.filter(a => a.bookIds.includes(work.id))).toHaveLength(1)
      expect(authorBooks(author.id)).toContainEqual(work)
      expect(author.biography.length).toBeGreaterThanOrEqual(3)
      expect(author.readingNotes).toHaveLength(3)
      const origin = getBookOrigin(work.id)!
      expect(origin.title.trim()).not.toBe("")
      expect(origin.paragraphs.length).toBeGreaterThanOrEqual(2)
      expect(origin.question.endsWith("?")).toBe(true)
      for (const sources of [author.sources, origin.sources]) {
        expect(sources.length).toBeGreaterThan(0)
        expect(new Set(sources.map(s => s.url)).size).toBe(sources.length)
        for (const { label, url } of sources) {
          expect(label.trim()).not.toBe("")
          const link = new URL(url)
          expect(link.protocol).toBe("https:")
          expect(link.hostname).not.toMatch(/(^|\.)danielkeyesauthor\.com$/i)
        }
      }
    }
  })

  it("отличает начало работы над текстом от даты публикации", () => {
    const dates = (id: string) => getBookOrigin(id)!.paragraphs.join(" ")
    expect(dates("eugene-onegin")).toMatch(/1823[\s\S]*1833/)
    expect(dates("master-and-margarita")).toMatch(/1930[\s\S]*1966[\s\S]*1967/)
    expect(dates("anna-karenina")).toMatch(/1873[\s\S]*1878/)
    expect(dates("flowers-for-algernon")).toMatch(/1959[\s\S]*1966/)
  })
})
