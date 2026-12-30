import type { MetadataRoute } from "next"
import { shareImage } from "@/lib/public-metadata"
import { works } from "@/lib/works"

export default function robots(): MetadataRoute.Robots {
  // Let crawlers see noindex on personal pages. Only exact catalog cover URLs
  // are exceptions to the API rule. Access checks still run in the media route.
  const covers = works.flatMap(work => {
    const image = shareImage(work)
    if (!image) return []
    const { pathname } = new URL(image.url)
    return pathname.startsWith("/api/media/") ? [pathname + "$"] : []
  })

  return {
    rules: {
      userAgent: "*",
      allow: ["/", ...covers],
      disallow: ["/api/", "/room/", "/diary/", "/stats/", "/plans/"],
    },
    sitemap: "https://lystoria.ru/sitemap.xml",
  }
}
