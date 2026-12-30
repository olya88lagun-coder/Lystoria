import { visitedJourneys } from "./journeys"
import { emptyPreferences, questions, type Interest } from "./reader-preferences"
import { atLastChapter } from "./reader-return"
import { validTravelMark } from "./travel-mark"
import type { AppState } from "./types"
import { works } from "./works"

// Two editorial themes and a cell on the 4 × 3 sheet. No plot or character data.
export const signatures: Record<string, [number, Interest, Interest]> = {
  "hero-of-our-time": [2, "voice", "ties"],
  "war-and-peace": [2, "ties", "voice"],
  "anna-karenina": [2, "voice", "nuance"],
  "east-of-eden": [0, "courage", "return"],
  "dead-souls": [0, "nuance", "clues"],
  "crime-and-punishment": [1, "courage", "return"],
  "eugene-onegin": [1, "nuance", "return"],
  "jane-eyre": [0, "voice", "courage"],
  "nineteen-eighty-four": [8, "voice", "courage"],
  "harry-potter-book": [5, "ties", "clues"],
  "the-prestige": [11, "clues", "nuance"],
  "shutter-island": [10, "clues", "nuance"],
  "shawshank-redemption": [3, "return", "ties"],
  "truman-show": [11, "voice", "clues"],
  arrival: [9, "clues", "courage"],
  "dead-poets-society": [8, "voice", "ties"],
  severance: [11, "voice", "clues"],
  "true-detective": [10, "nuance", "clues"],
  dark: [6, "clues", "ties"],
  "pride-and-prejudice": [0, "nuance", "return"],
  "flowers-for-algernon": [7, "voice", "ties"],
  interstellar: [9, "ties", "courage"],
  inception: [11, "clues", "return"],
  sherlock: [8, "clues", "ties"],
  "harry-potter-film": [2, "ties", "clues"],
  "master-and-margarita": [8, "nuance", "courage"],
  stalker: [3, "courage", "nuance"],
  chernobyl: [6, "courage", "voice"],
  "little-prince": [4, "ties", "courage"],
  beartown: [6, "courage", "ties"],
  friends: [7, "ties", "return"],
}

// Short invitations based on the opening premise. Never reveal the outcome.
const invitations: Record<string, string> = {
  "hero-of-our-time": "Задержитесь на горной дороге. Какой вопрос хочется задать встречному офицеру?",
  "war-and-peace": "Загляните в петербургский салон. По одной реплике попробуйте угадать, кто здесь свой.",
  "anna-karenina": "Понаблюдайте, как по-разному судят о семейном счастье в двух домах.",
  "east-of-eden": "Два поколения братьев пробуют выйти из семейного круга обид.",
  "dead-souls": "Прислушайтесь, как меняется голос Чичикова в каждом новом доме.",
  "crime-and-punishment": "Раскольников придумал правило. Сможет ли он по нему жить?",
  "eugene-onegin": "Рассказчик то защищает Онегина, то подшучивает над ним. Кому вы поверите?",
  "jane-eyre": "Джейн приходится решать, чем она готова поступиться ради любви.",
  "nineteen-eighty-four": "Одна запись в дневнике становится попыткой сохранить собственную память.",
  "harry-potter-book": "Посмотрите, кому Гарри доверяет по дороге в школу и почему.",
  "the-prestige": "Два фокусника по-разному рассказывают об одном соперничестве.",
  "shutter-island": "Проверьте, что на острове первым насторожит вас и что заметит маршал.",
  "shawshank-redemption": "За тюремными стенами у Энди и Рэда складывается необычная дружба.",
  "truman-show": "Что может поколебать доверие к городу, где вы знаете каждого соседа?",
  arrival: "Попробуйте вместе с Луизой понять, как задать первый вопрос незнакомцам.",
  "dead-poets-society": "На первом же уроке ученикам предлагают взглянуть на школу по-своему.",
  severance: "Можно ли довериться себе, если о своём рабочем дне вы ничего не помните?",
  "true-detective": "Два напарника вспоминают одно расследование. Сравните их рассказы.",
  dark: "Держите в поле зрения сразу несколько семей маленького города.",
  "pride-and-prejudice": "Примерьте на себя первое впечатление Элизабет о Дарси.",
  "flowers-for-algernon": "В отчётах Чарли особенно важно, что он называет дружбой.",
  interstellar: "Что значит сдержать обещание дочери, когда время течёт по-разному?",
  inception: "Присмотритесь, как личные воспоминания Кобба мешают точному плану.",
  sherlock: "Улики можно искать наперегонки с Холмсом или смотреть на него глазами Ватсона.",
  "harry-potter-film": "В первой поездке на поезде многое решает выбор попутчиков.",
  "master-and-margarita": "Уже на Патриарших каждый из собеседников уверен в своей правоте.",
  stalker: "Три путника идут в одно место с очень разными ожиданиями.",
  chernobyl: "Кто первым решится вслух сказать, что происходит на станции?",
  "little-prince": "Разговор в пустыне начинается с неожиданной просьбы нарисовать барашка.",
  beartown: "Как далеко может зайти верность своей команде?",
  friends: "Всё начинается с того, что одна из подруг решается изменить свою жизнь.",
}

const offMap: Record<string, string> = {
  "dead-souls": "Город NN · Россия, XIX век",
  "truman-show": "Сихэвен · вымышленный город",
  severance: "Офис Lumon",
  arrival: "Земля",
  interstellar: "Земля · будущее",
  inception: "Мир снов",
  stalker: "Зона",
}

type LocalReader = Pick<AppState, "progress" | "reader">

export function readerStories({ progress, reader }: LocalReader) {
  return works.flatMap(work => {
    const saved = progress[work.id]
    const mark = validTravelMark(work.id, saved)
    if (!mark) return []
    const finished = work.kind === "book" ? atLastChapter(work, saved)
      : saved.status === "finished" && (mark.kind !== "timecode" ||
        (mark.label === "Фильм просмотрен" && mark.seconds >= (work.durationMinutes ?? 0) * 60))
    const [stamp, first, second] = signatures[work.id] ?? [11]
    return [{ work, saved, finished, stamp, first, second, hero: reader?.heroes[work.id] }]
  }).sort((a, b) => (b.saved.lastActiveAt ?? "").localeCompare(a.saved.lastActiveAt ?? ""))
}

export function passport(state: LocalReader, canAccess: (id: string) => boolean) {
  const stops = visitedJourneys(state.progress, canAccess)
  const countries = new Set<string>()
  const eras = new Set<string>()
  const places = new Set<string>()
  const entries = readerStories(state).map(story => {
    const id = story.work.id
    const itinerary = stops.filter(stop => stop.workId === id)
    for (const stop of itinerary) {
      if (stop.country) countries.add(stop.country)
      places.add(stop.name)
      eras.add(stop.era)
    }
    if (id === "dead-souls" && canAccess(id)) {
      countries.add("Россия")
      eras.add("XIX век")
    }
    if (id === "interstellar" && canAccess(id)) eras.add("Будущее")
    return { ...story, itinerary, setting: canAccess(id) ? offMap[id] : undefined }
  })
  return { entries, countries: [...countries], eras: [...eras], places: [...places] }
}

export function portrait({ progress, reader = emptyPreferences }: LocalReader) {
  const stories = readerStories({ progress, reader })
  const scores = new Map<Interest, { score: number; sources: string[] }>()
  function add(key: Interest, weight: number, source: string) {
    const row = scores.get(key) ?? { score: 0, sources: [] }
    row.score += weight
    row.sources.push(source)
    scores.set(key, row)
  }
  for (const { id, options } of questions) {
    const answer = options.find(([key]) => key === reader.answers[id])
    if (answer) add(answer[0], 6, `Ваш ответ «${answer[1]}»`)
  }
  for (const { work, hero } of stories) {
    if (hero?.trait) add(hero.trait, 5, `${hero.name} · «${work.title}»`)
  }
  for (const { work, saved, finished, first, second, hero } of stories) {
    const rating = saved.rating ?? 0
    if (!first || !second || (rating > 0 && rating <= 2)) continue
    const favorite = saved.liked || rating >= 4
    const weight = (finished ? 2 : 1) + (favorite ? 2 : 0) + (hero && !hero.trait ? 1 : 0)
    const reason = hero && !hero.trait ? `Ваш герой · ${hero.name} · «${work.title}»`
      : `${saved.liked ? "Понравилось" : favorite ? "Высокая оценка" : finished ? "Завершено" : "Начато"} · «${work.title}»`
    add(first, weight, reason)
    add(second, weight, reason)
  }
  const themes = [...scores].map(([key, row]) => ({ key, ...row })).sort((a, b) => b.score - a.score)
  const suggestions = works.flatMap(work => {
    const saved = progress[work.id]
    if (validTravelMark(work.id, saved) || saved?.status === "finished" || saved?.status === "in_progress") return []
    if (saved?.rating && saved.rating <= 2) return []
    const signature = signatures[work.id]
    if (!signature) return []
    const matches = themes.filter(({ key }) => signature[1] === key || signature[2] === key)
    if (!matches.length) return []
    return [{ work, reason: matches[0].key, invitation: invitations[work.id], score: matches.reduce((sum, item) => sum + item.score, 0) }]
  }).sort((a, b) => b.score - a.score).slice(0, 3)
  return { stories, themes, suggestions }
}
