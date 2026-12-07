import type { MetadataRoute } from "next"

const siteUrl = "https://lystoria.ru"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/room/", "/diary/", "/stats/", "/plans/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
