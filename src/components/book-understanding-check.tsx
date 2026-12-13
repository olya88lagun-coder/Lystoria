"use client"

import { useRef, useState } from "react"
import type { UnderstandingQuestion } from "@/lib/types"

export function BookUnderstandingCheck({ questions, onSave, onOpenNotes, onReview, workTitle = "Преступления и наказания", boundaryLabel = "После эпилога", savedBoundary = "эпилогу" }: {
  questions: UnderstandingQuestion[]
  onSave: (text: string) => void
  onOpenNotes: () => void
  onReview: (topicId: string) => void
  workTitle?: string
  boundaryLabel?: string
  savedBoundary?: string
}) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [draft, setDraft] = useState("")
  const [finished, setFinished] = useState(false)
  const [saved, setSaved] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const question = questions[index]
  const selected = question?.options.find(option => option.id === answers[question.id])
  const observations = questions.filter(q => q.kind === "observation")
  const matched = observations.filter(q => q.correctId === answers[q.id]).length
  if (!question) return null

  function next() {
    if (index + 1 === questions.length) setFinished(true)
    else { setIndex(index + 1); setDraft("") }
    requestAnimationFrame(() => heading.current?.focus())
  }

  return <div className="film-quiz">
    <p className="film-eyebrow">{boundaryLabel} · без таймера</p>
    <h2 ref={heading} tabIndex={-1}>{finished ? "Что осталось после чтения" : "Проверить понимание"}</h2>
    <p>Вопросы о прочитанном: {observations.length}; о вашем восприятии: {questions.length - observations.length}. Личные трактовки не оцениваются. Результат сохраняется только по вашей кнопке.</p>
    {!finished ? <>
      <p className="film-quiz-progress">Вопрос {index + 1} из {questions.length} · {question.kind === "reflection" ? "Ваше прочтение — без оценки" : "Проверяем наблюдение"}</p>
      <form onSubmit={event => {
        event.preventDefault()
        if (!question.options.some(option => option.id === draft)) return
        setAnswers(previous => ({ ...previous, [question.id]: draft }))
        requestAnimationFrame(() => feedback.current?.focus())
      }}>
        <fieldset disabled={Boolean(selected)}><legend>{question.title}</legend>
          {question.options.map(option => <label key={option.id} className="film-quiz-option"><input type="radio" name={`book-check-${question.id}`} value={option.id} checked={(answers[question.id] || draft) === option.id} onChange={() => setDraft(option.id)} required /><span>{option.text}</span></label>)}
        </fieldset>
        {!selected && <button className="master-primary" disabled={!draft}>{question.kind === "reflection" ? "Выбрать это прочтение" : "Проверить ответ"}</button>}
      </form>
      {selected && <div className="film-quiz-feedback" ref={feedback} tabIndex={-1} role="status"><h3>{question.kind === "reflection" ? "Одно из возможных прочтений" : selected.id === question.correctId ? "Наблюдение совпало" : "Вернёмся к тексту"}</h3><p>{selected.feedback}</p>{question.kind === "observation" && selected.id !== question.correctId && <p><strong>По роману:</strong> {question.options.find(o => o.id === question.correctId)?.text}</p>}<button type="button" className="master-text-button" onClick={() => onReview(question.topicId)}>Открыть разбор этой темы</button></div>}
      <div className="film-quiz-actions">{index > 0 && <button className="master-secondary" onClick={() => { setIndex(index - 1); setDraft(""); requestAnimationFrame(() => heading.current?.focus()) }}>Предыдущий вопрос</button>}{selected && <button className="master-primary" onClick={next}>{index + 1 === questions.length ? "Посмотреть итог" : "Следующий вопрос"}</button>}</div>
    </> : <>
      <p>С текстом совпало {matched} из {observations.length} наблюдений. Это повод вернуться к деталям, а не оценка глубины вашего чтения.</p>
      <ul className="film-quiz-results">{questions.map(q => <li key={q.id}><strong>{q.title}</strong><p>{q.options.find(o => o.id === answers[q.id])?.text}</p><small>{q.kind === "reflection" ? "Личное прочтение — без оценки" : answers[q.id] === q.correctId ? "Наблюдение совпало" : "Полезно вернуться к сцене"}</small><br /><button className="master-text-button" onClick={() => onReview(q.topicId)}>Открыть разбор</button></li>)}</ul>
      <div className="film-quiz-actions"><button className="master-primary" disabled={saved} onClick={() => {
        onSave([`Проверка понимания «${workTitle}»`, `Наблюдения: ${matched} из ${observations.length}. Личные прочтения без оценки.`, ...questions.map(q => { const answer = q.options.find(o => o.id === answers[q.id]); return `${q.title}\nМой ответ: ${answer?.text}\n${answer?.feedback}` })].join("\n\n")); setSaved(true)
      }}>{saved ? "Ответы сохранены" : "Сохранить ответы в мои записи"}</button><button className="master-secondary" onClick={() => { setIndex(0); setAnswers({}); setDraft(""); setFinished(false); setSaved(false); requestAnimationFrame(() => heading.current?.focus()) }}>Пройти ещё раз</button>{saved && <button className="master-text-button" onClick={onOpenNotes}>Открыть мои записи</button>}</div>
      {saved && <p role="status">Личная запись сохранена в этом браузере с привязкой к {savedBoundary}.</p>}
    </>}
  </div>
}
