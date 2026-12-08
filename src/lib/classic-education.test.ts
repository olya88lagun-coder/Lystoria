import { describe, expect, it } from "vitest"
import {
  filterClassicEducation,
  isEducationItemOpen,
  isWorkFinished,
  type ClassicEducation,
} from "@/lib/classic-education"

const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })

const sample: ClassicEducation = {
  glossary: [
    {
      id: "khandra",
      term: "Хандра",
      meaning: "Тоска",
      unlockedAt: ch(1),
    },
  ],
  creationStory: [
    {
      id: "birth",
      title: "Рождение романа",
      body: "Текст",
      unlockedAt: ch(1),
    },
  ],
  eraGuide: [
    {
      id: "ball",
      title: "Бал",
      body: "Свет",
      unlockedAt: ch(1),
    },
  ],
  psychPortraits: [
    {
      id: "p-onegin",
      characterId: "onegin",
      title: "Онегин",
      wants: "a",
      fears: "b",
      contradiction: "c",
      choice: "d",
      unlockedAt: ch(1),
    },
  ],
  essays: [
    {
      id: "early",
      title: "Раннее",
      schoolQuestion: "?",
      body: "body",
      readerPrompt: "q",
      unlockedAt: ch(2),
    },
    {
      id: "finale",
      title: "Финал",
      schoolQuestion: "?",
      body: "spoiler body",
      readerPrompt: "q",
      requiresFinished: true,
    },
  ],
  stanzaLesson: {
    id: "stanza",
    title: "Строфа",
    summary: "14 строк",
    sampleStanzas: [],
    unlockedAt: ch(1),
  },
  activities: [
    {
      id: "a1",
      title: "Задание",
      prompt: "Заметьте",
      kind: "notice",
      unlockedAt: ch(1),
    },
  ],
  compositionStudio: {
    intro: "Каркас",
    prompts: [
      {
        id: "draft",
        title: "Черновик",
        schoolQuestion: "Тема",
        scaffold: ["Тезис"],
        unlockedAt: ch(2),
      },
      {
        id: "exam",
        title: "На весь роман",
        schoolQuestion: "Тема",
        scaffold: ["Тезис"],
        requiresFinished: true,
      },
    ],
  },
  quiz: {
    id: "quiz",
    requiresFinished: true,
    title: "Викторина",
    intro: "Проверка",
    questions: [
      {
        id: "q1",
        prompt: "Вопрос",
        options: ["А", "Б"],
        correctIndex: 0,
        why: "Потому что",
      },
    ],
  },
}

describe("classic education unlock", () => {
  it("opens bookmark-gated items and hides finished-only before the end", () => {
    expect(isEducationItemOpen(sample.essays[0]!, ch(2))).toBe(true)
    expect(isEducationItemOpen(sample.essays[1]!, ch(2))).toBe(false)
    expect(
      isEducationItemOpen(sample.essays[1]!, ch(2), { finished: true })
    ).toBe(true)
  })

  it("treats last chapter bookmark as finished when lastChapterIndex is set", () => {
    expect(isWorkFinished(ch(8), { lastChapterIndex: 8 })).toBe(true)
    expect(isWorkFinished(ch(7), { lastChapterIndex: 8 })).toBe(false)
  })

  it("filters education payload without leaking quiz or finale essays", () => {
    const open = filterClassicEducation(sample, ch(2), { lastChapterIndex: 8 })
    expect(open.glossary).toHaveLength(1)
    expect(open.essays.map((e) => e.id)).toEqual(["early"])
    expect(open.quiz).toBeNull()
    expect(open.compositionStudio.prompts.map((p) => p.id)).toEqual(["draft"])

    const done = filterClassicEducation(sample, ch(8), {
      lastChapterIndex: 8,
    })
    expect(done.essays.map((e) => e.id)).toEqual(["early", "finale"])
    expect(done.quiz?.id).toBe("quiz")
    expect(done.compositionStudio.prompts.map((p) => p.id)).toEqual([
      "draft",
      "exam",
    ])
  })
})
