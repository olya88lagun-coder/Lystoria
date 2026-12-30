import type { MetadataRoute } from "next"
import { lessons } from "@/lib/school-lessons"
import { heroCharactersHref, warCharactersHref, annaCharactersHref, crimeCharactersHref, lessonHref, masterCharactersHref, oneginCharactersHref, soulsCharactersHref } from "@/lib/story-links"
import { works } from "@/lib/works"
import { authors } from "@/lib/authors"

const siteUrl = "https://lystoria.ru"

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPaths = [
    "/",
    "/about",
    "/catalog",
    "/catalog/books",
    "/catalog/films",
    "/catalog/series",
    "/games",
    "/together",
    "/together/onegin",
    "/catalog/books/authors",
    "/catalog/books/school",
    crimeCharactersHref,
    oneginCharactersHref,
    soulsCharactersHref,
    annaCharactersHref,
    heroCharactersHref,
    warCharactersHref,
    masterCharactersHref,
    ...lessons.map(lesson => lessonHref(lesson.id)),
    ...works.map(work => `/work/${work.id}`),
    ...authors.map(author => `/catalog/books/authors/${author.id}`),
  ]

  return publicPaths.map((path) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }))
}
