"use client"

import { useEffect, useId, useState } from "react"
import type { StudyDebate } from "@/lib/literary-study"
import { parseReadingPosition, readingPositionNote } from "@/lib/reading-position"

export function SchoolReadingPosition({ workId, debates, onSave }: {
  workId: string; debates: StudyDebate[]; onSave: (text: string) => void
}) {
  const id = useId()
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [selectedId, setSelectedId] = useState("")
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const key = `lystoria.position.v1.${workId}`
  const selected = debates.find(debate => debate.id === selectedId) ?? debates[0]
  const value = selected ? drafts[selected.id] ?? "" : ""

  useEffect(() => {
    try {
      const stored = parseReadingPosition(localStorage.getItem(key))
      setDrafts(stored.drafts)
      setSelectedId(stored.selectedId)
    } catch { setError("Браузер не восстановил черновик. Сохраните новую мысль в записи перед уходом.") }
    setReady(true)
  }, [key])

  function persist(question: string, text?: string) {
    let next = drafts
    try {
      // Merge another tab's other questions; a chapter rollback never deletes hidden drafts.
      const latest = parseReadingPosition(localStorage.getItem(key))
      next = { ...drafts, ...latest.drafts, ...(text !== undefined ? { [question]: text } : {}) }
      localStorage.setItem(key, JSON.stringify({ selectedId: question, drafts: next }))
      setError("")
    } catch {
      next = { ...drafts, ...(text !== undefined ? { [question]: text } : {}) }
      setError("Браузер не сохранил черновик. Добавьте мысль в записи перед уходом.")
    }
    setDrafts(next)
    setSelectedId(question)
    setNotice("")
  }

  if (!selected) return null
  return <div className="school-position">
    <h3>Моё прочтение</h3>
    <label htmlFor={`${id}-question`}>Вопрос для моей позиции</label>
    <select id={`${id}-question`} name="reading-question" value={selected.id} disabled={!ready} onChange={event => persist(event.target.value)}>{debates.map(debate => <option key={debate.id} value={debate.id}>{debate.question}</option>)}</select>
    <label htmlFor={`${id}-position`}>Моя позиция</label>
    <textarea id={`${id}-position`} name="reading-position" autoComplete="off" value={value} disabled={!ready} onChange={event => persist(selected.id, event.target.value)} rows={5} placeholder="С чем вы согласны? Какая деталь поддерживает вашу мысль?…" />
    <p className="master-small">Черновик сохраняется в этом браузере отдельно для каждого вопроса. В записи попадут ваша мысль, вопрос и источники.</p>
    <button className="master-primary" disabled={!ready || !value.trim()} onClick={() => { onSave(readingPositionNote(selected, value)); setNotice("Мысль добавлена в «Мои записи».") }}>Сохранить мысль в записи</button>
    <p role="status" className="school-position-status">{notice}</p>
    {error && <p role="alert" className="master-error">{error}</p>}
  </div>
}
