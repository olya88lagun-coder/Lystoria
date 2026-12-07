import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { WorkWorkspace } from "@/components/work-workspace"
import { StoreProvider } from "./store"
import { AccessProvider } from "./access-context"
import { getWork, works } from "./works"
import { workHeroSrc } from "./work-hero"
import { mediaUrl } from "./media-url"

it("gives every book a hero image: dedicated header when present, otherwise the cover", () => {
  const books = works.filter((work) => work.kind === "book")
  expect(books.length).toBeGreaterThan(5)
  for (const book of books) {
    const hero = workHeroSrc(book)
    expect(hero).toBeTruthy()
    expect(hero).toBe(book.headerSrc ?? book.coverSrc)
  }
})

it("renders curated book pages with a full-bleed hero background for current and cover-only books", () => {
  const withHeader = getWork("jane-eyre")!
  const coverOnly = getWork("little-prince")!
  for (const work of [withHeader, coverOnly]) {
    const html = renderToStaticMarkup(
      <StoreProvider>
        <AccessProvider>
          <WorkWorkspace work={work} />
        </AccessProvider>
      </StoreProvider>,
    )
    expect(html).toContain('class="work-page master-book"')
    expect(html).not.toContain("crime-book")
    expect(html).toContain(mediaUrl(workHeroSrc(work))!)
  }
})

it("makes full-bleed hero the default master-book style, not a Crime-only exception", () => {
  const css = readFileSync(join(process.cwd(), "src/app/master-book.css"), "utf8")
  expect(css).toMatch(/\.master-hero\s*\{[^}]*max-width:\s*none/s)
  expect(css).toMatch(/\.master-hero\s*\{[^}]*background-size:\s*cover/s)
  expect(css).not.toMatch(/\.crime-book\s+\.master-hero/)
})
