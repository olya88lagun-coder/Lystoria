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
  showQuiz = true,
}: {
  education: ClassicEducation
  showQuiz?: boolean
}) {
  const activities = education.activities
  const [activityIndex, setActivityIndex] = useState(0)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [revealed, setRevealed] = useState(false)
  const [finished, setFinished] = useState(false)

  const quiz = education.quiz
  const questions = quiz?.questions ?? []
  const question = questions[step]
  const chosen = question ? answers[question.id] : undefined

  const safeActivityIndex = Math.min(
    Math.max(activityIndex, 0),
    Math.max(activities.length - 1, 0)
  )
  const openActivity = activities[safeActivityIndex] ?? null

  const score = useMemo(() => {
    if (!quiz) return null
    let right = 0
    for (const item of quiz.questions) {
      if (answers[item.id] === item.correctIndex) right += 1
    }
    return { right, total: quiz.questions.length }
  }, [answers, quiz])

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
    setRevealed(answers[questions[step + 1]?.id ?? ""] !== undefined)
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
    <div className={showQuiz ? "classic-studio" : "classic-studio classic-studio-activities"}>
      <section className="classic-studio-panel" aria-label="Задания к роману">
        <header className="classic-studio-header">
          <p className="classic-studio-eyebrow">Практика</p>
          <h2>Задания</h2>
          <p>Одно задание за раз — в своём темпе.</p>
        </header>

        {activities.length && openActivity ? (
          <>
            <div className="classic-activity-progress" aria-hidden="true">
              {activities.map((activity, index) => (
                <span
                  key={activity.id}
                  className={
                    index < safeActivityIndex
                      ? "is-done"
                      : index === safeActivityIndex
                        ? "is-current"
                        : undefined
                  }
                />
              ))}
            </div>
            <p className="classic-quiz-step-label">
              Задание {safeActivityIndex + 1} из {activities.length}
            </p>
            <article className="classic-activity-card" aria-live="polite">
              <p className="classic-studio-eyebrow">
                {ACTIVITY_KIND_LABEL[openActivity.kind]}
              </p>
              <h3>{openActivity.title}</h3>
              <p>{openActivity.prompt}</p>
              {openActivity.hint ? (
                <p className="classic-activity-hint">Подсказка: {openActivity.hint}</p>
              ) : null}
              <div className="classic-quiz-nav">
                <button
                  type="button"
                  className="master-secondary"
                  onClick={() => setActivityIndex((i) => Math.max(0, i - 1))}
                  disabled={safeActivityIndex === 0}
                >
                  Назад
                </button>
                <button
                  type="button"
                  className="master-primary"
                  onClick={() =>
                    setActivityIndex((i) => Math.min(activities.length - 1, i + 1))
                  }
                  disabled={safeActivityIndex >= activities.length - 1}
                >
                  {safeActivityIndex >= activities.length - 1 ? "Конец" : "Дальше"}
                </button>
              </div>
            </article>
          </>
        ) : (
          <p className="classic-studio-empty">Задания появятся по мере чтения.</p>
        )}
      </section>

      {showQuiz && <section className="classic-studio-panel classic-quiz-panel" aria-label="Викторина">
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
                  {quiz?.id === "beartown-reading"
                    ? score.right === score.total
                      ? "Вы вспомнили все восемь деталей. Какая из них при повторном чтении показалась бы вам самой важной?"
                      : "Если какой-то вопрос вас озадачил, вернитесь к разбору сцены или обсудите её с лисом."
                    : score.right === score.total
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
                Итоговая викторина откроется у последней закладки романа,
                включая эпилог, если он есть в книге.
              </p>
            </header>
          </>
        )}
      </section>}
    </div>
  )
}
