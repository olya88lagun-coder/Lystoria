import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { WorkActivitiesQuiz } from "./work-activities-quiz"
import { eugeneOneginEducation } from "@/lib/worlds/eugene-onegin-education"
import { filterClassicEducation } from "@/lib/classic-education"

it("shows one quiz question at a time instead of a question wall", () => {
  const education = filterClassicEducation(
    eugeneOneginEducation,
    { kind: "chapter", index: 8, label: "Глава 8" },
    { lastChapterIndex: 8 }
  )
  const html = renderToStaticMarkup(<WorkActivitiesQuiz education={education} />)
  expect(html).toContain("classic-quiz-card")
  expect(html).toContain("Вопрос 1 из")
  expect(html).toContain(education.quiz!.questions[0]!.prompt)
  expect(html).not.toContain(education.quiz!.questions[1]!.prompt)
  expect(html).toContain("Задание 1 из")
  expect(html).toContain("classic-activity-card")
  expect(html).not.toContain("classic-activity-nav")
  expect(html).toContain(education.activities[0]!.title)
  expect(html).not.toContain(education.activities[1]!.title)
})
