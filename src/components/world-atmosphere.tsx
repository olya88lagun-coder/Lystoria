"use client"

import { mediaUrl } from "@/lib/media-url"
import type { WorldAtmosphere as Atmosphere } from "@/lib/types"

/**
 * Thematic wash for a closed-world work page.
 * Image stays clearly visible when present; tint-only worlds still get atmosphere.
 */
export function WorldAtmosphere({ atmosphere }: { atmosphere: Atmosphere }) {
  const tint = atmosphere.tint ?? "#07140f"
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {atmosphere.imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mediaUrl(atmosphere.imageSrc) ?? atmosphere.imageSrc}
          alt=""
          className="absolute inset-0 h-full w-full scale-[1.03] object-cover object-center"
          decoding="async"
          fetchPriority="high"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 70% 50% at 70% 20%, ${atmosphere.glow ?? "rgba(167,184,138,0.18)"}, transparent 60%),
              radial-gradient(ellipse 50% 40% at 15% 80%, rgba(90,110,100,0.25), transparent 55%),
              linear-gradient(160deg, ${tint}, #07140f 70%)
            `,
          }}
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(90deg,
              rgba(7,20,15,0.78) 0%,
              rgba(7,20,15,0.45) 38%,
              rgba(7,20,15,0.18) 62%,
              rgba(7,20,15,0.35) 100%),
            linear-gradient(180deg,
              rgba(7,20,15,0.35) 0%,
              rgba(7,20,15,0.12) 40%,
              rgba(7,20,15,0.55) 100%),
            radial-gradient(ellipse 55% 45% at 78% 35%, ${atmosphere.glow ?? "rgba(212,160,90,0.2)"}, transparent 70%)
          `,
        }}
      />
      <div className="echo-grain absolute inset-0 opacity-[0.04]" />
    </div>
  )
}
