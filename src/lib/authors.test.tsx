import { expect, it } from "vitest"
import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { authors, authorBooks, getAuthor, getAuthorForWork } from "./authors"
import { works } from "./works"
import { AuthorsDirectory, AuthorProfile } from "@/components/book-authors"
import { WorldCatalog } from "@/components/world-catalog"
import { StoreProvider } from "./store"
import { AccessProvider } from "./access-context"

it("maps all ten books to exactly one real author without screen adaptations", () => {
  expect(authors).toHaveLength(10)
  expect(new Set(authors.map(a => a.id)).size).toBe(10)
  const books = works.filter(w => w.kind === "book")
  expect(authors.flatMap(a => authorBooks(a.id).map(w => w.id)).sort()).toEqual(books.map(w => w.id).sort())
  expect(getAuthorForWork("harry-potter-book")?.id).toBe("jk-rowling")
  expect(getAuthorForWork("harry-potter-film")).toBeUndefined()
  expect(getAuthor("missing")).toBeUndefined()
  expect(authorBooks("missing")).toEqual([])
})

it("shows the directory and only available books on the author page", () => {
  const directory = renderToStaticMarkup(<AuthorsDirectory />)
  for (const author of authors) {
    expect(directory).toContain(`/catalog/books/authors/${author.id}`)
    expect(directory).toContain(`/api/media/brand/authors/${author.id}.webp`)
    expect(existsSync(resolve("content/media/brand/authors", `${author.id}.webp`))).toBe(true)
    const html = renderToStaticMarkup(<AuthorProfile author={author} />)
    expect(html).toContain(`Рисованный портрет: ${author.name}`)
    expect(html).toContain("Художественный портрет Листории")
    expect(html).toContain("Биография")
    expect(html).toContain(author.years)
    expect(html).toContain(`Годы жизни: ${author.years}`)
    expect(html).toContain("Книги в Листории")
    expect(html).toContain("На что обратить внимание при чтении")
    expect(author.biography.length).toBeGreaterThanOrEqual(4)
    expect(author.years.length).toBeGreaterThan(3)
    for (const work of authorBooks(author.id)) expect(html).toContain(`/work/${work.id}`)
    expect(html).not.toContain("/work/harry-potter-film")
    expect(author.sources.length).toBeGreaterThan(0)
  }
})

it("places authors navigation inside Books and links author names on book cards", () => {
  const render = (kind: "book" | "film" | "series") => renderToStaticMarkup(<StoreProvider><AccessProvider><WorldCatalog kind={kind} /></AccessProvider></StoreProvider>)
  expect(render("book")).toContain('href="/catalog/books/authors"')
  expect(render("book")).toContain('href="/catalog/books/authors/jk-rowling"')
  expect(render("film")).not.toContain('href="/catalog/books/authors"')
  expect(render("series")).not.toContain('href="/catalog/books/authors"')
})
