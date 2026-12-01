import type { Bookmark, Work } from "@/lib/types"
import { getUnlockedWorld } from "@/lib/worlds"

const DEFAULT_COMPANION = [
  "Почему герой поступает именно так?",
  "Задай 3 вопроса по этому месту",
  "Какая мысль здесь главная?",
  "С кем из героев мне поспорить?",
]

const DEFAULT_CONFUSION = [
  "Что здесь кажется странным?",
  "Разложи сцену по шагам",
  "Кого я могу путать в этой сцене?",
  "Что мне проверить самому?",
]

const MIM_COMPANION_BY_STAGE: { minChapter: number; prompts: string[] }[] = [
  {
    minChapter: 1,
    prompts: [
      "Кто такой Воланд на этом этапе?",
      "Почему Берлиоз так уверен в себе?",
      "Что странного в разговоре у пруда?",
    ],
  },
  {
    minChapter: 2,
    prompts: [
      "Как Москва связана с линией Пилата?",
      "Почему Пилат мучается после допроса?",
      "Чем Иешуа пугает власть?",
    ],
  },
  {
    minChapter: 7,
    prompts: [
      "Что не так с квартирой №50?",
      "Зачем Воланду свита?",
      "Почему Москва боится бытовых чудес?",
    ],
  },
  {
    minChapter: 12,
    prompts: [
      "Что разоблачает сеанс в варьете?",
      "Зачем Воланду сцена перед залом?",
      "Какую жадность показывает публика?",
    ],
  },
  {
    minChapter: 13,
    prompts: [
      "Кто такой Мастер на этом этапе?",
      "Как роман Мастера рифмуется с Пилатом?",
      "Почему рукопись важнее славы?",
    ],
  },
  {
    minChapter: 19,
    prompts: [
      "Почему Маргарита принимает знак?",
      "Чем её любовь отличается от страха Москвы?",
      "Какую цену она уже готова платить?",
    ],
  },
]

export function companionPrompts(work: Work, bookmark: Bookmark): string[] {
  if (work.id !== "master-and-margarita") return DEFAULT_COMPANION
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const matched = [...MIM_COMPANION_BY_STAGE]
    .reverse()
    .find((row) => chapter >= row.minChapter)
  return matched?.prompts ?? DEFAULT_COMPANION
}

export function confusionPrompts(work: Work, bookmark: Bookmark): string[] {
  const unlocked = getUnlockedWorld(work.id, bookmark)
  if (unlocked.confusionNodes.length > 0) {
    return unlocked.confusionNodes.slice(-3).map((node) => node.title)
  }
  if (work.id === "master-and-margarita") {
    return [
      "Кто такой Воланд?",
      "Как связаны два сюжета?",
      "Что здесь ещё путается?",
    ]
  }
  return DEFAULT_CONFUSION
}
