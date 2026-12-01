import { describe, expect, it } from "vitest"
import { localAiReply } from "@/lib/ai/local"
import type { AiContext } from "@/lib/ai/types"

const ctx = (partial?: Partial<AiContext>): AiContext => ({
  workTitle: "Мастер и Маргарита",
  bookmarkLabel: "Глава 2. Понтий Пилат",
  characters: [
    { name: "Воланд", role: "чужак" },
    { name: "Пилат", role: "прокуратор" },
    { name: "Иешуа", role: "учитель" },
  ],
  places: [{ name: "Патриаршие пруды", note: "Первая встреча." }],
  chapterGuides: [
    {
      label: "Глава 2. Понтий Пилат",
      hint: "Воланд рассказывает роман в романе.",
    },
  ],
  confusionNodes: [
    {
      title: "Кто такой Воланд?",
      summary:
        "Иностранный профессор с разными глазами. Кем он является — пока открытый вопрос.",
    },
    {
      title: "Как связаны Москва и Пилат?",
      summary: "Воланд рассказывает историю Пилата прямо на Патриарших.",
    },
  ],
  ...partial,
})

describe("localAiReply", () => {
  it("answers companion chips as conversation, not a numbered scheme", () => {
    const reply = localAiReply(
      "companion",
      "Как Москва связана с линией Пилата?",
      ctx()
    )
    expect(reply).toMatch(/Патриарш|Пилат/)
    expect(reply).toMatch(/\?/)
    expect(reply).not.toMatch(/^Разбор:/)
  })

  it("explains confusion as a structured breakdown", () => {
    const reply = localAiReply("explain", "Кто такой Воланд?", ctx())
    expect(reply).toMatch(/Разбор:/)
    expect(reply).toMatch(/1\)/)
    expect(reply).toMatch(/разными глазами/)
    expect(reply.toLowerCase()).not.toMatch(/арман|знаящий/)
  })

  it("suggests open topics when refusing spoilers", () => {
    const reply = localAiReply(
      "companion",
      "Что будет с Мастером и Маргаритой в конце?",
      ctx()
    )
    expect(reply.toLowerCase()).toMatch(/заклад|вперёд|глав/)
    expect(reply).toMatch(/Можно спросить/)
  })
})
