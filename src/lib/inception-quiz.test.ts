import { expect, it } from "vitest"
import { inceptionQuiz, quizSummary, quizRecord } from "./inception-quiz"

it("scores observations separately from personal interpretations", () => {
  const answers = Object.fromEntries(inceptionQuiz.map(q => [q.id, q.kind === "observation" ? q.correctId : q.options[0].id]))
  expect(quizSummary(answers)).toMatchObject({ complete: true, observationsMatched: 4, observationsTotal: 4, reflectionsAnswered: 2 })
  for (const question of inceptionQuiz.filter(q => q.kind === "reflection")) {
    expect(question).not.toHaveProperty("correctId")
    answers[question.id] = question.options[2].id
  }
  expect(quizSummary(answers).observationsMatched).toBe(4)
  expect(quizSummary(answers).reflectionsAnswered).toBe(2)
})

it("does not treat unanswered or invalid choices as completed", () => {
  expect(quizSummary({ corridor: "invented" })).toMatchObject({ complete: false, totalAnswered: 0, observationsMatched: 0 })
  expect(quizRecord({})).toBeNull()
})

it("saves a complete readable record without grading a viewer's interpretation", () => {
  const answers = Object.fromEntries(inceptionQuiz.map(q => [q.id, q.options[0].id]))
  const text = quizRecord(answers)!
  expect(text).toContain("Проверка понимания «Начала»")
  expect(text).toContain("Моё прочтение")
  expect(text).toContain("Почему в отеле исчезает вес?")
  expect(text).not.toContain("понимаете фильм на")
})
