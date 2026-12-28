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
    expect(html).toContain('class="work-page master-book')
    if (work.id === "jane-eyre" || work.id === "little-prince") expect(html).toContain('class="school-hero"')
    expect(html).not.toContain("crime-book")
    if (work.id === "little-prince") expect(html).toContain(mediaUrl("/atmospheres/little-prince.jpg")!)
    else expect(html).toContain(mediaUrl(workHeroSrc(work))!)
  }
})

it("makes full-bleed hero the default master-book style, not a Crime-only exception", () => {
  const css = readFileSync(join(process.cwd(), "src/app/master-book.css"), "utf8")
  expect(css).toMatch(/\.master-hero\s*\{[\s\S]*?max-width:\s*none/)
  expect(css).toMatch(/\.master-hero\s*\{[\s\S]*?background-size:\s*100%\s*100%,\s*cover/)
  expect(css).toMatch(/\.master-hero\s*\{[\s\S]*?background-position:\s*center,\s*center/)
  expect(css).toMatch(/\.master-hero--contain\s*\{[\s\S]*?background-size:\s*100%\s*100%,\s*contain/)
  expect(css).not.toMatch(/\.crime-book\s+\.master-hero/)
  expect(css).not.toMatch(/background-position:\s*62%/)
})

it("uses contain for cover-only curated heroes and cover for wide headers", () => {
  const jane = renderToStaticMarkup(
    <StoreProvider><AccessProvider><WorkWorkspace work={getWork("jane-eyre")!} /></AccessProvider></StoreProvider>,
  )
  const prince = renderToStaticMarkup(
    <StoreProvider><AccessProvider><WorkWorkspace work={getWork("little-prince")!} /></AccessProvider></StoreProvider>,
  )
  expect(jane).toContain('class="school-hero"')
  expect(jane).toContain(mediaUrl("/places/jane-eyre/header.webp")!)
  expect(prince).toContain('class="school-hero"')
  expect(prince).toContain(mediaUrl("/atmospheres/little-prince.jpg")!)
  expect(prince).not.toContain("master-hero--contain")
})

it("fits legacy world-hero cover fallbacks without cropping", () => {
  const css = readFileSync(join(process.cwd(), "src/app/listoria.css"), "utf8")
  expect(css).toMatch(/\.world-hero--contain\s*\{[\s\S]*?contain/)
})

it("renders the Beartown school-style hero, custom art, map and scene gallery", () => {
  const html = renderToStaticMarkup(
    <StoreProvider><AccessProvider><WorkWorkspace work={getWork("beartown")!} /></AccessProvider></StoreProvider>,
  )
  expect(html).toContain('class="school-hero"')
  expect(html).toContain(mediaUrl("/places/beartown/header.png")!)
  expect(html).toContain("Карта Бьорнстада")
  expect(html).toContain("/api/media/places/beartown/chapters/chapter-01.png")
  expect(html).not.toMatch(/chapters\/chapter-(05|12|24)\.png/)
})
