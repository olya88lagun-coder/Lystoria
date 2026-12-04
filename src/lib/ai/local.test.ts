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
  it("does not carry an old topic into an explicit new question", () => {
    const reply = localAiReply("companion", "А кто такой Иешуа?", ctx(), [
      { role: "user", content: "Как связаны Москва и Пилат?" },
    ])
    expect(reply).toMatch(/Иешуа — учитель/)
    expect(reply).not.toMatch(/Патриарших/)
  })

  it("does not treat a shared Pilate token as the Moscow/Pilate confusion node", () => {
    const reply = localAiReply("companion", "А кто такой Пилат?", ctx(), [
      { role: "user", content: "Как связаны Москва и Пилат?" },
    ])
    expect(reply).toMatch(/Пилат — прокуратор/)
    expect(reply).not.toMatch(/Воланд рассказывает историю Пилата/)
  })
  it("does not pick the Moscow/Pilate topic on a shared place name alone", () => {
    expect(
      localAiReply("companion", "Почему Москва боится любви?", ctx())
    ).toMatch(/нет достаточно точного ответа/)
  })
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
    expect(reply).not.toMatch(/не смешивайте|что вы додумали/)
    expect(reply).toMatch(/разными глазами/)
    expect(reply.toLowerCase()).not.toMatch(/арман|знаящий/)
  })

  it("answers Woland chip with trailing words from the confusion node", () => {
    const reply = localAiReply(
      "companion",
      "Кто такой Воланд на этом этапе?",
      ctx({
        bookmarkLabel: "Глава 1. Никогда не разговаривайте с неизвестными",
      })
    )
    expect(reply).toMatch(/разн.*глаз|иностранн|профессор/i)
    expect(reply).not.toMatch(/нет подробного ответа/)
  })

  it("answers Berlioz confidence from a prepared chapter-one node", () => {
    const reply = localAiReply(
      "companion",
      "Почему Берлиоз так уверен в себе?",
      ctx({
        bookmarkLabel: "Глава 1. Никогда не разговаривайте с неизвестными",
        confusionNodes: [
          {
            title: "Почему Берлиоз так уверен в себе?",
            summary:
              "Берлиоз говорит как образованный редактор: для него евангельский Иисус — легенда, а не историческое лицо, и он уверенно поправляет Ивана.",
            discussionQuestion:
              "Тебе его уверенность кажется силой мысли или привычкой не сомневаться?",
          },
        ],
      })
    )
    expect(reply).toMatch(/редактор|Иисус|Иван/i)
    expect(reply).not.toMatch(/нет достаточно точного ответа|нет подробного ответа/)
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

  it("answers Chernobyl graphite as structured explain", () => {
    const reply = localAiReply(
      "explain",
      "Почему все спорят про графит?",
      ctx({
        workTitle: "Чернобыль",
        bookmarkLabel: "S01E02. Сохраняйте спокойствие",
        characters: [
          { name: "Валерий Легасов", role: "академик" },
          { name: "Борис Щербина", role: "зампред" },
        ],
        places: [{ name: "Крыша реактора", note: "Графит и жар." }],
        chapterGuides: [
          {
            label: "S01E02. Сохраняйте спокойствие",
            hint: "Учёные спорят о графите.",
          },
        ],
        confusionNodes: [
          {
            title: "Что взорвалось на станции?",
            summary:
              "Ночью на четвёртом блоке сорвало крышу. В пультовой спорят о графите.",
          },
        ],
      })
    )
    expect(reply).toMatch(/Разбор:/)
    expect(reply).toMatch(/графит/)
  })

  it("talks Chernobyl liquidators as companion, not a scheme", () => {
    const reply = localAiReply(
      "companion",
      "Что стоит зачистка для ликвидаторов?",
      ctx({
        workTitle: "Чернобыль",
        bookmarkLabel: "S01E04",
        characters: [{ name: "Ликвидатор", role: "зачистка крыши" }],
        places: [{ name: "Двор Припяти", note: "Пустые дворы." }],
        chapterGuides: [
          {
            label: "S01E04",
            hint: "Ликвидаторы и зачистка.",
          },
        ],
        confusionNodes: [
          {
            title: "Что стоит «зачистка»?",
            summary:
              "Секунды на крыше и приказ убрать то, чего машины не берут.",
          },
        ],
      })
    )
    expect(reply).toMatch(/крыше|доз|приказ/i)
    expect(reply).toMatch(/\?/)
    expect(reply).not.toMatch(/^Разбор:/)
  })
})
