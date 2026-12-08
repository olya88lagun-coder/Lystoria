"use client"

import { useMemo, useState } from "react"
import type { ClassicActivity, ClassicEducation } from "@/lib/classic-education"

const ACTIVITY_KIND_LABEL: Record<ClassicActivity["kind"], string> = {
  notice: "Заметить",
  compare: "Сравнить",
  argue: "Поспорить",
  form: "Форма",
}

export function WorkActivitiesQuiz({
  education,
}: {
  education: ClassicEducation
}) {
  const [activityId, setActivityId] = useState<string | null>(
    education.activities[0]?.id ?? null
  )
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [revealed, setRevealed] = useState(false)
  const [finished, setFinished] = useState(false)

  const quiz = education.quiz
  const questions = quiz?.questions ?? []
  const question = questions[step]
  const chosen = question ? answers[question.id] : undefined

  const score = useMemo(() => {
    if (!quiz) return null
    let right = 0
    for (const item of quiz.questions) {
      if (answers[item.id] === item.correctIndex) right += 1
    }
    return { right, total: quiz.questions.length }
  }, [answers, quiz])

  const openActivity =
    education.activities.find((activity) => activity.id === activityId) ?? null

  function pickOption(optionIndex: number) {
    if (!question) return
    setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))
    setRevealed(true)
  }

  function goNext() {
    if (!questions.length) return
    if (step >= questions.length - 1) {
      setFinished(true)
      return
    }
    setStep((current) => current + 1)
    setRevealed(Boolean(answers[questions[step + 1]?.id ?? ""]))
  }

  function goPrev() {
    if (step <= 0) return
    const prev = step - 1
    setStep(prev)
    setRevealed(answers[questions[prev]?.id ?? ""] !== undefined)
    setFinished(false)
  }

  function restartQuiz() {
    setAnswers({})
    setStep(0)
    setRevealed(false)
    setFinished(false)
  }

  return (
    <div className="classic-studio">
      <section className="classic-studio-panel" aria-label="Задания к роману">
        <header className="classic-studio-header">
          <p className="classic-studio-eyebrow">Практика</p>
          <h2>Задания</h2>
          <p>Одно задание на экране — спокойно, без стены текста.</p>
        </header>

        {education.activities.length ? (
          <>
            <div className="classic-activity-nav" role="tablist" aria-label="Список заданий">
              {education.activities.map((activity, index) => (
                <button
                  key={activity.id}
                  type="button"
                  role="tab"
                  aria-selected={activityId === activity.id}
                  onClick={() => setActivityId(activity.id)}
                >
                  <span>{index + 1}</span>
                  {activity.title}
                </button>
              ))}
            </div>
            {openActivity ? (
              <article className="classic-activity-card" aria-live="polite">
                <p className="classic-studio-eyebrow">
                  {ACTIVITY_KIND_LABEL[openActivity.kind]}
                </p>
                <h3>{openActivity.title}</h3>
                <p>{openActivity.prompt}</p>
                {openActivity.hint ? (
                  <p className="classic-activity-hint">Подсказка: {openActivity.hint}</p>
                ) : null}
              </article>
            ) : null}
          </>
        ) : (
          <p className="classic-studio-empty">Задания появятся по мере чтения.</p>
        )}
      </section>

      <section className="classic-studio-panel classic-quiz-panel" aria-label="Викторина">
        {quiz ? (
          <>
            <header className="classic-studio-header">
              <p className="classic-studio-eyebrow">{quiz.title}</p>
              <h2>Викторина</h2>
              <p>{quiz.intro}</p>
            </header>

            <div className="classic-quiz-progress" aria-hidden="true">
              {questions.map((item, index) => (
                <span
                  key={item.id}
                  className={
                    finished || index < step
                      ? "is-done"
                      : index === step
                        ? "is-current"
                        : undefined
                  }
                />
              ))}
            </div>
            <p className="classic-quiz-step-label">
              {finished
                ? "Итог"
                : `Вопрос ${step + 1} из ${questions.length}`}
            </p>

            {finished && score ? (
              <div className="classic-quiz-result">
                <p className="classic-quiz-score">
                  {score.right} из {score.total}
                </p>
                <p>
                  {score.right === score.total
                    ? "Все ответы совпали с ключом. Можно вернуться к спорным сценам и проверить своё чтение."
                    : "Это не оценка личности — ключ помогает свериться с текстом. Пройдите ещё раз или откройте разборы сцен."}
                </p>
                <button type="button" className="master-primary" onClick={restartQuiz}>
                  Пройти ещё раз
                </button>
              </div>
            ) : question ? (
              <article className="classic-quiz-card" aria-live="polite">
                <h3>{question.prompt}</h3>
                <div className="classic-quiz-options" role="group" aria-label="Варианты ответа">
                  {question.options.map((option, optionIndex) => {
                    const selected = chosen === optionIndex
                    const correct = optionIndex === question.correctIndex
                    const tone =
                      revealed && selected
                        ? correct
                          ? "is-correct"
                          : "is-wrong"
                        : revealed && correct
                          ? "is-correct"
                          : selected
                            ? "is-selected"
                            : ""
                    return (
                      <button
                        key={option}
                        type="button"
                        className={tone}
                        aria-pressed={selected}
                        onClick={() => pickOption(optionIndex)}
                      >
                        {option}
                      </button>
                    )
                  })}
                </div>
                {revealed ? (
                  <p className="classic-quiz-why">
                    {chosen === question.correctIndex ? "Верно. " : "Не совсем. "}
                    {question.why}
                  </p>
                ) : null}
                <div className="classic-quiz-nav">
                  <button
                    type="button"
                    className="master-secondary"
                    onClick={goPrev}
                    disabled={step === 0}
                  >
                    Назад
                  </button>
                  <button
                    type="button"
                    className="master-primary"
                    onClick={goNext}
                    disabled={chosen === undefined}
                  >
                    {step >= questions.length - 1 ? "К итогу" : "Дальше"}
                  </button>
                </div>
              </article>
            ) : null}
          </>
        ) : (
          <>
            <header className="classic-studio-header">
              <p className="classic-studio-eyebrow">Викторина</p>
              <h2>Пока закрыта</h2>
              <p>
                Итоговая викторина откроется, когда отметите роман как завершённый
                или дойдёте закладкой до последней главы.
              </p>
            </header>
          </>
        )}
      </section>
    </div>
  )
}
