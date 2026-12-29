import { getWork } from "./works"

export const interests = {
  nuance: {
    label: "Неоднозначные герои",
    title: "Как понять того, с кем вы не согласны?",
    text: "Интереснее всего бывает задержаться рядом с героем после его ошибки. Какую деталь он опустил бы, если бы сам рассказывал эту историю?",
    reason: "Герой даёт повод пересмотреть первое впечатление.",
  },
  courage: {
    label: "Нравственный выбор",
    title: "Что вы сделали бы на месте героя?",
    text: "Больше всего для спора даёт момент перед решением, когда ещё можно поступить иначе. Попробуйте защитить выбор каждого участника сцены.",
    reason: "У каждого решения здесь есть цена.",
  },
  return: {
    label: "Второй шанс",
    title: "Можно ли начать заново?",
    text: "Иногда перемену выдаёт маленький поступок. Особенно интересно сравнить две похожие сцены и заметить, где герой впервые ведёт себя иначе.",
    reason: "Здесь стоит присмотреться к попытке изменить свою жизнь.",
  },
  ties: {
    label: "Близость и дружба",
    title: "Как чужие люди становятся близкими?",
    text: "Многое можно понять по тому, кто остался рядом в неловкую минуту. Вспомните первый жест заботы, который один из героев едва заметил.",
    reason: "Отношения здесь меняются через маленькие жесты.",
  },
  clues: {
    label: "Скрытые связи",
    title: "Какая деталь изменит всю картину?",
    text: "Особое удовольствие в таких историях — вернуться к началу со своей версией. Попробуйте отыскать первую сцену, которая эту версию ставит под сомнение.",
    reason: "Ранние подсказки здесь легко пропустить.",
  },
  voice: {
    label: "Свобода быть собой",
    title: "Кто решает, каким быть герою?",
    text: "Особенно много о герое говорит момент, когда он перестаёт играть привычную роль. Чей голос он слышит, пока учится говорить от себя?",
    reason: "Здесь герой пробует выйти за рамки чужих ожиданий.",
  },
} as const

export type Interest = keyof typeof interests
export const questions = [
  { id: "character", title: "С кем хочется задержаться подольше?", options: [
    ["nuance", "С тем, кого трудно разгадать"], ["return", "С тем, кто пробует снова"],
    ["voice", "С тем, кто идёт своим путём"], ["ties", "С надёжным другом"],
  ] },
  { id: "scene", title: "На какой сцене вы бы остановились?", options: [
    ["courage", "Нужно сделать трудный выбор"], ["clues", "Нашлась странная улика"],
    ["ties", "Двое решились поговорить начистоту"], ["nuance", "У противника есть своя правда"],
  ] },
  { id: "ending", title: "О чём хочется спорить после финала?", options: [
    ["return", "Можно ли было всё исправить"], ["courage", "Кто отвечает за последствия"],
    ["clues", "Что на самом деле произошло"], ["voice", "Удалось ли герою остаться собой"],
  ] },
] as const

export type Hero = { name: string; trait?: Interest }
export type ReaderPreferences = {
  heroes: Record<string, Hero>
  answers: Partial<Record<typeof questions[number]["id"], Interest>>
}

export const emptyPreferences: ReaderPreferences = { heroes: {}, answers: {} }

export function readPreferences(raw: unknown): ReaderPreferences {
  const { heroes, answers } = (raw ?? {}) as Partial<ReaderPreferences>
  const clean: ReaderPreferences = { heroes: {}, answers: {} }
  for (const [id, hero] of Object.entries(heroes ?? {})) {
    if (!getWork(id) || typeof hero?.name !== "string") continue
    const name = hero.name.trim()
    if (!name || name.length > 60) continue
    const trait = hero.trait
    clean.heroes[id] = typeof trait === "string" && Object.hasOwn(interests, trait) ? { name, trait } : { name }
  }
  for (const { id, options } of questions) {
    const value = answers?.[id]
    if (value && options.some(([key]) => key === value)) clean.answers[id] = value
  }
  return clean
}
