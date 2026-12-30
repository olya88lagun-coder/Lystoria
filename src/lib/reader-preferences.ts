import { getWork } from "./works"

export const interests = {
  nuance: {
    label: "Неоднозначные герои",
    title: "Как понять того, с кем вы не согласны?",
    text: "Похоже, вам интересно понять героя, даже когда трудно одобрить его поступок. Какую деталь он опустил бы, если бы сам рассказывал эту историю?",
  },
  courage: {
    label: "Нравственный выбор",
    title: "Что вы сделали бы на месте героя?",
    text: "Вас могут особенно увлекать сцены, где у каждого есть веская причина поступить по-своему. Чью сторону вы приняли сначала и кто заставил вас усомниться?",
  },
  return: {
    label: "Второй шанс",
    title: "Можно ли начать заново?",
    text: "Кажется, вам хочется дать герою ещё одну попытку. В двух похожих сценах вы можете заметить ту маленькую разницу, с которой для него всё изменилось.",
  },
  ties: {
    label: "Близость и дружба",
    title: "Как чужие люди становятся близкими?",
    text: "Вам могут быть дороги истории, где дружба складывается из мелочей. Кто первым остался рядом в неловкую минуту, хотя вполне мог уйти?",
  },
  clues: {
    label: "Скрытые связи",
    title: "Какая деталь изменит всю картину?",
    text: "Кажется, вам нравится собирать свою версию событий. Когда всё уже сошлось, хочется вернуться к началу и проверить, какая деталь ускользнула при первой встрече.",
  },
  voice: {
    label: "Свобода быть собой",
    title: "Кто решает, каким быть герою?",
    text: "Похоже, вас трогает момент, когда герой перестаёт играть привычную роль. Какой маленький поступок первым выдаёт эту перемену?",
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
