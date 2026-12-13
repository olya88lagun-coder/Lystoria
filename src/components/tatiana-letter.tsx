"use client"

import { useEffect, useState } from "react"
import type { LetterArtifact } from "@/lib/classic-education"

/** Folded letter → unfold → ink lines. Public-domain Pushkin excerpt. */
export function TatianaLetter({ artifact }: { artifact: LetterArtifact }) {
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(0)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduceMotion(mq.matches)
    const onChange = () => setReduceMotion(mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  useEffect(() => {
    if (!open) {
      setVisible(0)
      return
    }
    if (reduceMotion) {
      setVisible(artifact.lines.length)
      return
    }
    setVisible(0)
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setVisible(i)
      if (i >= artifact.lines.length) window.clearInterval(id)
    }, 110)
    return () => window.clearInterval(id)
  }, [open, artifact.lines.length, reduceMotion])

  return (
    <section className="tatiana-letter" aria-label={artifact.title}>
      <p className="tatiana-letter-kicker">Сцена письма</p>
      <h4>{artifact.title}</h4>
      <p className="tatiana-letter-lead">{artifact.lead}</p>

      {!open ? (
        <button
          type="button"
          className="tatiana-letter-seal"
          onClick={() => setOpen(true)}
          aria-expanded={false}
        >
          <span className="tatiana-letter-fold" aria-hidden="true" />
          <span className="tatiana-letter-wax" aria-hidden="true">
            Т
          </span>
          <strong>Развернуть письмо</strong>
          <small>Строки проявятся одна за другой</small>
        </button>
      ) : (
        <article className="tatiana-letter-sheet is-open" aria-live="polite">
          <button
            type="button"
            className="tatiana-letter-close"
            onClick={() => setOpen(false)}
          >
            Свернуть
          </button>
          <ol className="tatiana-letter-lines">
            {artifact.lines.map((line, index) => (
              <li
                key={`${index}-${line.slice(0, 12)}`}
                className={index < visible ? "is-inked" : undefined}
                style={{ transitionDelay: `${Math.min(index, 8) * 20}ms` }}
              >
                {line}
              </li>
            ))}
          </ol>
          <p className="tatiana-letter-note">{artifact.footnote}</p>
        </article>
      )}
    </section>
  )
}
