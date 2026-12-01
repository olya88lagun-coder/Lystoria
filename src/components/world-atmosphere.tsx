"use client"

import type { WorldAtmosphere as Atmosphere } from "@/lib/types"

/**
 * Fixed thematic wash behind a closed-world work page.
 * Image stays soft and empty; readability comes from stacked scrims.
 */
export function WorldAtmosphere({ atmosphere }: { atmosphere: Atmosphere }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-[5] overflow-hidden"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={atmosphere.imageSrc}
        alt=""
        className="absolute inset-0 h-full w-full scale-105 object-cover opacity-45"
      />
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 70% 50% at 80% 20%, ${atmosphere.glow ?? "rgba(212,160,90,0.14)"}, transparent 55%),
            linear-gradient(180deg, rgba(7,20,15,0.72) 0%, rgba(7,20,15,0.55) 45%, rgba(7,20,15,0.82) 100%),
            linear-gradient(90deg, rgba(7,20,15,0.7) 0%, rgba(7,20,15,0.35) 55%, rgba(7,20,15,0.65) 100%)
          `,
        }}
      />
      <div className="echo-grain absolute inset-0 opacity-[0.06]" />
    </div>
  )
}
