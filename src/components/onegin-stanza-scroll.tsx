"use client"

import { useEffect, useRef, useState } from "react"

/** Scroll-driven line reveal for one Onegin stanza (public domain). */
export function OneginStanzaScroll({
  label,
  lines,
  note,
}: {
  label: string
  lines: string[]
  note: string
}) {
  const rootRef = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduceMotion(mq.matches)
    const onChange = () => setReduceMotion(mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  useEffect(() => {
    if (reduceMotion) {
      setProgress(1)
      return
    }
    const root = rootRef.current
    if (!root) return

    const update = () => {
      const rect = root.getBoundingClientRect()
      const view = window.innerHeight || 1
      // Start revealing when the block enters the lower third; finish mid-viewport.
      const start = view * 0.82
      const end = view * 0.28
      const raw = (start - rect.top) / (start - end)
      setProgress(Math.min(1, Math.max(0, raw)))
    }

    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [reduceMotion])

  const visibleCount = reduceMotion
    ? lines.length
    : Math.max(1, Math.ceil(progress * lines.length))

  return (
    <section
      ref={rootRef}
      className="onegin-stanza-scroll"
      aria-label={label}
      data-progress={progress.toFixed(2)}
    >
      <p className="onegin-stanza-kicker">Строфа в движении</p>
      <h4>{label}</h4>
      <p className="onegin-stanza-hint">{note}</p>
      <ol className="onegin-stanza-lines">
        {lines.map((line, index) => (
          <li
            key={`${index}-${line.slice(0, 16)}`}
            className={index < visibleCount ? "is-visible" : undefined}
            style={{ transitionDelay: `${index * 18}ms` }}
          >
            <span aria-hidden="true" className="onegin-stanza-index">
              {index + 1}
            </span>
            <span>{line}</span>
          </li>
        ))}
      </ol>
      <p className="onegin-stanza-scheme" aria-hidden="true">
        AbAb · ccdd · EffE · gg
      </p>
    </section>
  )
}
