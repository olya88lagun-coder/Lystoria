import type { Metadata } from "next"
import { expect, it } from "vitest"
import { metadata as home } from "@/app/page"
import { metadata as about } from "@/app/about/page"
import { metadata as catalog } from "@/app/catalog/page"
import { generateMetadata as section } from "@/app/catalog/[format]/page"
import { metadata as directory } from "@/app/catalog/books/authors/page"
import { generateMetadata as profile } from "@/app/catalog/books/authors/[id]/page"
import { metadata as crimeCharacters } from "@/app/catalog/books/crime-and-punishment/characters/page"
import { metadata as oneginCharacters } from "@/app/catalog/books/eugene-onegin/characters/page"
import { metadata as masterCharacters } from "@/app/catalog/books/master-and-margarita/characters/page"
import { metadata as heroCharacters } from "@/app/catalog/books/hero-of-our-time/characters/page"
import { metadata as warCharacters } from "@/app/catalog/books/war-and-peace/characters/page"
import { metadata as annaCharacters } from "@/app/catalog/books/anna-karenina/characters/page"
import { metadata as soulsCharacters } from "@/app/catalog/books/dead-souls/characters/page"
import { metadata as school } from "@/app/catalog/books/school/page"
import { generateMetadata as lesson } from "@/app/catalog/books/school/[id]/page"
import { metadata as games } from "@/app/games/page"
import { metadata as together } from "@/app/together/page"
import { metadata as club } from "@/app/together/onegin/page"
import { generateMetadata as story } from "@/app/work/[id]/page"
import { metadata as room } from "@/app/room/page"
import { metadata as diary } from "@/app/diary/page"
import { metadata as journeys } from "@/app/journeys/page"
import { metadata as plans } from "@/app/plans/page"
import { metadata as words } from "@/app/words/page"
import { metadata as passport } from "@/app/passport/page"
import { metadata as stats } from "@/app/stats/page"
import robots from "@/app/robots"
import sitemap from "@/app/sitemap"
import { authors } from "./authors"
import { catalogEntries } from "./catalog"
import { shareImage } from "./public-metadata"
import { lessons } from "./school-lessons"
import { lessonHref } from "./story-links"
import { works } from "./works"

const byId = (id: string) => ({ params: Promise.resolve({ id }) })

it("publishes a distinct title, description and self-canonical URL for every sitemap entry", async () => {
  const pages: Record<string, Metadata> = {
    "/": home, "/about": about, "/catalog": catalog, "/games": games,
    "/catalog/books/authors": directory, "/catalog/books/school": school,
    "/catalog/books/crime-and-punishment/characters": crimeCharacters,
    "/catalog/books/eugene-onegin/characters": oneginCharacters,
    "/catalog/books/dead-souls/characters": soulsCharacters,
    "/catalog/books/hero-of-our-time/characters": heroCharacters,
    "/catalog/books/war-and-peace/characters": warCharacters,
    "/catalog/books/anna-karenina/characters": annaCharacters,
    "/catalog/books/master-and-margarita/characters": masterCharacters,
    "/together": together, "/together/onegin": club,
  }
  for (const format of ["books", "films", "series"]) {
    pages["/catalog/" + format] = await section({ params: Promise.resolve({ format }) })
  }
  for (const { id } of authors) pages["/catalog/books/authors/" + id] = await profile(byId(id))
  for (const { id } of lessons) pages[lessonHref(id)] = await lesson(byId(id))
  for (const { id } of works) pages["/work/" + id] = await story(byId(id))

  const titles = new Set()
  const descriptions = new Set()
  const urls = []
  for (const [path, meta] of Object.entries(pages)) {
    const url = "https://lystoria.ru" + path
    expect(meta.alternates?.canonical, path).toBe(url)
    expect(meta.robots ?? {}, path).not.toMatchObject({ index: false })
    expect(meta.title, path).toEqual(expect.stringMatching(/\S/))
    expect(meta.description, path).toEqual(expect.stringMatching(/\S/))
    expect(meta.openGraph, path).toMatchObject({ title: meta.title, description: meta.description, url })
    expect(meta.twitter, path).toMatchObject({ title: meta.title, description: meta.description })
    titles.add(meta.title)
    descriptions.add(meta.description)
    urls.push(url)
  }
  expect(urls.sort()).toEqual(sitemap().map(item => item.url).sort())
  expect(titles.size).toBe(urls.length)
  expect(descriptions.size).toBe(urls.length)
})

it("uses the published scope and distinguishes the book from its film adaptation", async () => {
  for (const entry of catalogEntries()) {
    if (!entry.workId || entry.worldReadiness !== "ready") continue
    const meta = await story(byId(entry.workId))
    expect(meta.title).toContain(entry.title)
    expect(meta.title).not.toMatch(/путеводитель/i)
  }
  expect((await story(byId("friends"))).title).toContain("1–4")
  expect((await story(byId("dead-souls"))).title).toContain("первый том")
  expect((await story(byId("flowers-for-algernon"))).title).toContain("17 отчётов")
  expect((await story(byId("harry-potter-book"))).title).toContain("книги")
  expect((await story(byId("harry-potter-film"))).title).toContain("фильма")
  expect(await story(byId("unknown"))).toEqual({})
})

it("keeps personal and checkout pages out of search", () => {
  const urls = sitemap().map(item => new URL(item.url).pathname)
  for (const [path, meta] of Object.entries({ room, diary, journeys, plans, words, passport, stats })) {
    expect(meta.robots, path).toMatchObject({ index: false })
    expect(urls).not.toContain("/" + path)
  }
})

it("permits only exact public cover images within the blocked API", async () => {
  const { rules } = robots()
  if (Array.isArray(rules)) throw new Error("Expected one policy for all crawlers")
  expect(rules.disallow).toContain("/api/")
  const allowed = ["/"]
  for (const work of works) {
    const image = shareImage(work)
    expect(image, work.id).toBeDefined()
    const meta = await story(byId(work.id))
    expect(meta.openGraph?.images).toEqual([image])
    if (["eugene-onegin", "master-and-margarita"].includes(work.id)) {
      expect(image).toMatchObject({ url: `https://lystoria.ru/og/${work.id}.jpg`, width: 1200, height: 630 })
    } else {
      expect(image?.url).toBe("https://lystoria.ru/api/media" + work.coverSrc)
      allowed.push("/api/media" + work.coverSrc + "$")
    }
  }
  expect(rules.allow).toEqual(allowed)
  for (const coverSrc of ["/places/hero.webp", "/covers/../hero.jpg", "https://example.org/a.webp"]) {
    expect(shareImage({ id: "new", kind: "book", title: "Test", coverSrc })).toBeUndefined()
  }
  expect(club.openGraph?.images).toEqual((await lesson(byId("eugene-onegin"))).openGraph?.images)
  expect(together.openGraph?.images).toEqual((await story(byId("the-prestige"))).openGraph?.images)
})
