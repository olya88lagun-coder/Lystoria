"use client"

import { useState } from "react"
import { ImageIcon } from "lucide-react"
import { mediaUrl } from "@/lib/media-url"

export function SchoolIllustrationFallback() {
  return <div className="school-art-fallback">
    <ImageIcon size={26} aria-hidden="true" />
    <span>Иллюстрация пока недоступна</span>
  </div>
}

export function SchoolIllustration({ src, alt, width = 1200, height = 800 }: {
  src?: string; alt: string; width?: number; height?: number
}) {
  const [failedSrc, setFailedSrc] = useState<string>()
  if (!src || src === failedSrc) return <SchoolIllustrationFallback />
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={mediaUrl(src)} alt={alt} width={width} height={height}
      loading="lazy" decoding="async" onError={() => setFailedSrc(src)} />
  )
}
