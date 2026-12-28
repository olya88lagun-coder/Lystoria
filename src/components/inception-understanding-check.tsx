"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { inceptionQuiz, quizSummary, quizRecord, type QuizAnswers, type InceptionQuizQuestion } from "@/lib/inception-quiz"
import { inceptionWorld } from "@/lib/inception-content"

export function InceptionUnderstandingCheck({ season, onSave, onOpenNotes, onReview, questions = inceptionQuiz, topics = inceptionWorld.confusionNodes, recordTitle = "Проверка понимания «Начала»" }: {
  season?: number
  questions?: InceptionQuizQuestion[]
  topics?: typeof inceptionWorld.confusionNodes
  recordTitle?: string
  onSave: (text: string) => void
  onOpenNotes: () => void
  onReview: (topicId: string) => void
}) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswers>({})
  const [draft, setDraft] = useState("")
  const [finished, setFinished] = useState(false)
  const [saved, setSaved] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const initial = useRef(true)
  const question = questions[index]
  const submitted = answers[question.id]
  const selected = question.options.find(option => option.id === submitted)
  const summary = quizSummary(answers, questions)
  const topic = topics.find(node => node.id === question.topicId)!

  useEffect(() => {
    if (initial.current) { initial.current = false; return }
    heading.current?.focus()
  }, [index, finished])

  function confirm(event: FormEvent) {
    event.preventDefault()
    if (!question.options.some(option => option.id === draft)) return
    setAnswers(previous => ({ ...previous, [question.id]: draft }))
    requestAnimationFrame(() => feedback.current?.focus())
  }

  function advance() {
    if (!submitted) return
    if (index === questions.length - 1) setFinished(true)
    else { setIndex(index + 1); setDraft("") }
  }

  function restart() {
    setAnswers({}); setDraft(""); setIndex(0); setFinished(false); setSaved(false)
  }

  return <div className="film-quiz">
    <p className="film-eyebrow">{season ? `После финала · сезон ${season}` : "После полного просмотра · без таймера"}</p>
    <h2 ref={heading} tabIndex={-1}>{finished ? "Что удалось собрать воедино" : "Проверить понимание"}</h2>
    {!finished ? <>
      <p className="film-section-lead">{season && questions.length === 3 ? "Первые два вопроса помогут вспомнить подробности сезона. Последний — о ваших впечатлениях. Ответы можно сохранить в записях." : season ? "Первые четыре вопроса помогут вспомнить подробности сериала. Последние два — о ваших впечатлениях. Ответы можно сохранить в дневнике." : "Шесть вопросов о связях и смыслах. Четыре наблюдения можно проверить по фильму; у двух личных прочтений нет правильного варианта. Ответы останутся здесь до ухода из проверки. В конце их можно сохранить в записи."}</p>
      <p className="film-quiz-progress">Вопрос {index + 1} из {questions.length} · {question.kind === "observation" ? (season ? "По сюжету" : "Проверяем наблюдение") : "Ваше мнение"}</p>
      <form onSubmit={confirm}>
        <fieldset disabled={Boolean(submitted)}>
          <legend>{question.title}</legend>
          {question.options.map(option => <label className="film-quiz-option" key={option.id}>
            <input type="radio" name={`quiz-${question.id}`} value={option.id} checked={(submitted || draft) === option.id} onChange={() => setDraft(option.id)} required />
            <span>{option.text}</span>
          </label>)}
        </fieldset>
        {!submitted && <button type="submit" className="master-primary" disabled={!draft}>{question.kind === "observation" ? "Проверить ответ" : "Выбрать ответ"}</button>}
      </form>
      {selected && <div ref={feedback} tabIndex={-1} className="film-quiz-feedback" role="status">
        <h3>{question.kind === "reflection" ? "Одно из возможных прочтений" : submitted === question.correctId ? "Верно" : "Вернёмся к деталям сцены"}</h3>
        <p>{selected.feedback}</p>
        {question.kind === "observation" && submitted !== question.correctId && <p>{season ? <><strong>Верный ответ</strong><br /></> : <strong>По фильму: </strong>}{question.options.find(option => option.id === question.correctId)?.text}</p>}
        <details><summary>{season ? "Вернуться к сцене" : "Подготовленный разбор этой темы"}</summary><p>{topic.summary}</p></details>
      </div>}
      <div className="film-quiz-actions">
        {index > 0 && <button className="master-secondary" onClick={() => { setIndex(index - 1); setDraft("") }}>Предыдущий вопрос</button>}
        {submitted && <button className="master-primary" onClick={advance}>{index === questions.length - 1 ? "Посмотреть итог" : "Следующий вопрос"}</button>}
      </div>
    </> : <>
      <p className="film-section-lead">{season ? `Верных ответов — ${summary.observationsMatched} из ${summary.observationsTotal}. Ниже можно вспомнить каждую сцену и обсудить её с лисом.` : <>С показанными событиями совпало {summary.observationsMatched} из {summary.observationsTotal} наблюдений. Это ориентир для повторного взгляда, а не оценка того, насколько глубоко вы поняли фильм.</>}</p>
      <h3>К чему можно вернуться</h3>
      <ul className="film-quiz-results">{questions.filter(q => q.kind === "observation").map(q => <li key={q.id}>
        <strong>{q.title}</strong><p>{q.kind === "observation" && answers[q.id] === q.correctId ? (season ? "Вы верно запомнили эту сцену." : "Наблюдение совпало с фильмом.") : "Есть детали, к которым полезно вернуться."}</p>
        <button className="master-text-button" onClick={() => onReview(q.topicId)}>Открыть разбор</button>
      </li>)}</ul>
      <h3>Ваше прочтение</h3>
      <p className="film-section-lead">{season ? "Здесь у каждого зрителя свой ответ. Что в этой истории особенно задело вас?" : "Эти ответы не добавляют и не отнимают баллы. Важнее, какими деталями фильма вы их обоснуете."}</p>
      <ul className="film-quiz-results">{questions.filter(q => q.kind === "reflection").map(q => <li key={q.id}><strong>{q.title}</strong><p>{q.options.find(option => option.id === answers[q.id])?.text}</p></li>)}</ul>
      <div className="film-quiz-actions"><button className="master-primary" disabled={saved} onClick={() => { const text = quizRecord(answers, questions, recordTitle); if (text) { onSave(text); setSaved(true) } }}>{saved ? "Ответы сохранены" : "Сохранить ответы в мои записи"}</button><button className="master-secondary" onClick={restart}>Пройти ещё раз</button>{saved && <button className="master-text-button" onClick={onOpenNotes}>Открыть мои записи</button>}</div>
      <p className="master-small" role={saved ? "status" : undefined}>{saved ? (season ? `Ответы сохранены в записях к сезону ${season}.` : "Ответы сохранены в этом браузере с привязкой к полному просмотру фильма.") : "Если хотите перечитать ответы позже, сохраните их в своих записях."}</p>
    </>}
  </div>
}
