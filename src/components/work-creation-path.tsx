"use client"

import type { CreationTimelineBeat, HeroRouteStop } from "@/lib/classic-education"

export function WorkCreationPath({
  timeline,
  route,
  onOpenPlace,
}: {
  timeline: CreationTimelineBeat[]
  route: HeroRouteStop[]
  onOpenPlace?: (placeId: string) => void
}) {
  if (!timeline.length && !route.length) return null

  return (
    <section className="creation-path" aria-label="Создание романа и маршрут героев">
      {timeline.length ? (
        <div className="creation-timeline">
          <p className="text-xs uppercase tracking-[0.16em] text-[#8d5e2b]">
            История создания
          </p>
          <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#1f3a2d]">
            1823–1831
          </h3>
          <ol>
            {timeline.map((beat) => (
              <li key={beat.id}>
                <time>{beat.year}</time>
                <div>
                  <strong>{beat.title}</strong>
                  <p>{beat.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      {route.length ? (
        <div className="hero-route">
          <p className="text-xs uppercase tracking-[0.16em] text-[#8d5e2b]">
            Маршрут
          </p>
          <h3 className="font-[family-name:var(--font-display)] text-xl text-[#1f3a2d]">
            Путь по местам романа
          </h3>
          <div className="hero-route-strip" role="list">
            {route.map((stop, index) => (
              <div key={stop.id} className="hero-route-stop" role="listitem">
                {index > 0 ? <span className="hero-route-arrow" aria-hidden="true">→</span> : null}
                <button
                  type="button"
                  className="master-secondary"
                  onClick={() => onOpenPlace?.(stop.placeId)}
                  disabled={!onOpenPlace}
                >
                  {stop.label}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
