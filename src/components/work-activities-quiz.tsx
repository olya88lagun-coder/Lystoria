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
  const [activityId, setActivityId] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})

  const score = useMemo(() => {
    if (!education.quiz) return null
    let right = 0
    for (const question of education.quiz.questions) {
      if (answers[question.id] === question.correctIndex) right += 1
    }
    return { right, total: education.quiz.questions.length }
  }, [answers, education.quiz])

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <p className="text-xs uppercase tracking-[0.16em] text-[#8d5e2b]">
          Задания
        </p>
        <ul className="space-y-2">
          {education.activities.map((activity) => {
            const open = activityId === activity.id
            return (
              <li key={activity.id}>
                <button
                  type="button"
                  onClick={() => setActivityId(open ? null : activity.id)}
                  className="w-full rounded-[1.2rem] border border-[#8d6a45]/55 bg-[#5c4a38] px-4 py-3 text-left text-[#f7efe2]"
                >
                  <span className="font-[family-name:var(--font-display)] text-lg text-[#fff8ee]">
                    {activity.title}
                  </span>
                  <span className="mt-1 block text-xs uppercase tracking-[0.12em] text-[#4a3b28]/70">
                    {ACTIVITY_KIND_LABEL[activity.kind]}
                  </span>
                  {open ? (
                    <span className="mt-2 block space-y-2 text-sm text-[#4a3b28]">
                      <span className="block">{activity.prompt}</span>
                      {activity.hint ? (
                        <span className="block text-[#6b4420]/90">
                          Подсказка: {activity.hint}
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {education.quiz ? (
        <section className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#8d5e2b]">
              {education.quiz.title}
            </p>
            <p className="mt-1 text-sm text-[#4a3b28]">{education.quiz.intro}</p>
            {score ? (
              <p className="mt-2 text-sm text-[#6b4420]">
                Отмечено верных: {score.right} из {score.total}
              </p>
            ) : null}
          </div>
          <ul className="space-y-4">
            {education.quiz.questions.map((question, index) => {
              const chosen = answers[question.id]
              const showWhy = revealed[question.id]
              return (
                <li
                  key={question.id}
                  className="rounded-[1.35rem] border border-[#8d6a45]/55 bg-[#5c4a38] px-4 py-4 text-[#f7efe2]"
                >
                  <p className="text-sm font-medium text-[#fff8ee]">
                    {index + 1}. {question.prompt}
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    {question.options.map((option, optionIndex) => {
                      const selected = chosen === optionIndex
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            setAnswers((prev) => ({
                              ...prev,
                              [question.id]: optionIndex,
                            }))
                            setRevealed((prev) => ({
                              ...prev,
                              [question.id]: true,
                            }))
                          }}
                          className={
                            selected
                              ? "rounded-[1rem] border border-[#8d5e2b] bg-[#ead3a6] px-3 py-2 text-left text-sm text-[#6b4420]"
                              : "rounded-[1rem] border border-[#8d6a45]/45 bg-[#fff5df] px-3 py-2 text-left text-sm text-[#1f2a22]"
                          }
                        >
                          {option}
                        </button>
                      )
                    })}
                  </div>
                  {showWhy ? (
                    <p className="mt-3 text-sm text-[#4a3b28]">
                      {chosen === question.correctIndex
                        ? "Верно. "
                        : "Не совсем. "}
                      {question.why}
                    </p>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </section>
      ) : (
        <p className="rounded-[1.2rem] border border-[#8d6a45]/45 bg-[#fff5df] px-4 py-3 text-sm text-[#4a3b28]">
          Итоговая викторина откроется, когда отметите роман как завершённый
          (или дойдёте закладкой до последней главы).
        </p>
      )}
    </div>
  )
}
