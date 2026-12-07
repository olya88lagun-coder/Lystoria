import type { MetadataRoute } from "next"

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
  ]

  return publicPaths.map((path) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }))
}
