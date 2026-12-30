import type { Metadata } from "next"
import { mediaUrl } from "./media-url"
import type { Work } from "./types"

const site = "https://lystoria.ru"

// Only the two school plates and the covers already displayed in the public catalog.
// Never fall back to a scene, a header image or an arbitrary media URL.
export function shareImage(work: Work) {
  const alt = `${work.title} · Листория`
  if (work.id === "eugene-onegin" || work.id === "master-and-margarita") {
    return { url: `${site}/og/${work.id}.jpg`, alt, width: 1200, height: 630 }
  }
  if (!work.coverSrc || !/^\/(?:brand\/)?covers\/[a-z0-9-]+\.(?:webp|jpg)$/.test(work.coverSrc)) return
  const cover = mediaUrl(work.coverSrc)
  if (cover) return { url: site + cover, alt }
}

export function publicMetadata({ path, title, description, work }: {
  path: string
  title: string
  description: string
  work?: Work
}): Metadata {
  const url = new URL(path, site).href
  const image = work && shareImage(work)
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, type: "website", locale: "ru_RU", siteName: "Листория",
      ...(image && { images: [image] }),
    },
    twitter: {
      card: image && "width" in image ? "summary_large_image" : "summary",
      title, description,
      ...(image && { images: [image.url] }),
    },
  }
}
