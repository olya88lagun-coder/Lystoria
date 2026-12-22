"use client"

import { useState } from "react"
import type { CompositionPrompt } from "@/lib/classic-education"

type Investigation = NonNullable<NonNullable<CompositionPrompt["reading"]>["investigation"]>

export function OneginInvestigation({ investigation, source, enabled, onSave, onDiary }: {
  investigation: Investigation
  source: string
  enabled: boolean
  onSave: (text: string) => boolean
  onDiary: () => void
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const [draft, setDraft] = useState("")
  const [status, setStatus] = useState<"saved" | "failed" | null>(null)
  const evidence = selected === null ? undefined : investigation.evidence[selected]

  return <article className="onegin-page onegin-case">
    <h2>{investigation.title}</h2>
    <p>Проследите, как менялись решения героев в шестой главе. Выберите момент, когда примирение ещё кажется вам возможным.</p>
    <a href={source} target="_blank" rel="noreferrer">Читать главу VI в РВБ ↗</a>
    <fieldset>
      <legend>Ход событий</legend>
      <ol>
        {investigation.evidence.map((item, index) => <li key={item.title}>
          <label>
            <input type="radio" name="onegin-case-evidence" checked={selected === index} onChange={() => {
              setSelected(index)
              setStatus(null)
            }} />
            <strong>{item.title}</strong>
          </label>
          <small>{item.locator}</small>
          <p>{item.observation}</p>
        </li>)}
      </ol>
    </fieldset>
    {evidence && <section aria-label="Проверка версии" className="onegin-case-version">
      <h3>Что могло измениться?</h3>
      <p>{evidence.possibility}</p>
      <h3>Что могло помешать?</h3>
      <p>{evidence.objection}</p>
      <form onSubmit={event => {
        event.preventDefault()
        if (!enabled || !draft.trim() || status === "saved") return
        setStatus(onSave([
          investigation.title, evidence.title, draft.trim(), evidence.locator, source,
        ].join("\n\n")) ? "saved" : "failed")
      }}>
        <label htmlFor="onegin-case-argument">Моя версия</label>
        <p id="onegin-case-hint">Что могло предотвратить дуэль? Назовите деталь из текста и возражение, на которое нужно ответить.</p>
        <textarea id="onegin-case-argument" aria-describedby="onegin-case-hint" rows={4}
          value={draft} onChange={event => { setDraft(event.target.value); setStatus(null) }} />
        <button className="master-primary" disabled={!enabled || !draft.trim() || status === "saved"}>Сохранить в дневник</button>
      </form>
      {status === "failed" && <p role="alert">Запись не сохранилась. Текст остался в форме. Попробуйте снова.</p>}
      {status === "saved" && <p role="status">Версия сохранена к главе VI. <button className="reading-link" onClick={onDiary}>Открыть дневник</button></p>}
    </section>}
  </article>
}
