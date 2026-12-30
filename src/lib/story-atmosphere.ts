import type { Work, WorkProgress } from "./types"

export type Sound = "rain" | "wind" | "waves" | "rails" | "clock" | "fire" | "hum" | "space" | "garden"
export type Scenery = {
  title: string
  light: "snow" | "rain" | "sparks" | "stars" | "mist" | "leaves"
  sound: Sound
  pace: number
  question: string
}

// Only public, opening details. No plot points, even if the mark moves back.
const scenes: Partial<Record<string, Scenery>> = {
  "hero-of-our-time": {
    title: "Ветер над перевалом", light: "mist", sound: "wind", pace: .8,
    question: "Какой рассказ короче всего сделал бы для вас долгую дорогу?",
  },
  "war-and-peace": {
    title: "Июльский вечер в Петербурге", light: "sparks", sound: "clock", pace: .95,
    question: "К какому разговору в гостиной Шерер вы бы прислушались?",
  },
  "anna-karenina": {
    title: "Стук колёс", light: "snow", sound: "rails", pace: .83,
    question: "Кого в семье Облонских вам хочется выслушать первым?",
  },
  "east-of-eden": {
    title: "Ветер в долине Салинас", light: "leaves", sound: "wind", pace: 1.15,
    question: "Какого цвета долина Салинас в вашем воображении?",
  },
  "dead-souls": {
    title: "Бричка на просёлке", light: "leaves", sound: "rails", pace: 1.27,
    question: "Что бы вы первым делом спросили у приезжего господина?",
  },
  "crime-and-punishment": {
    title: "Петербургский гул", light: "mist", sound: "hum", pace: 1.2,
    question: "Где сильнее чувствуется теснота — в каморке или на улице?",
  },
  "eugene-onegin": {
    title: "Часы в гостиной", light: "sparks", sound: "clock", pace: 1,
    question: "В какой строке вы впервые услышали усмешку рассказчика?",
  },
  "jane-eyre": {
    title: "Дождь за шторой", light: "rain", sound: "rain", pace: 1.15,
    question: "От чего Джейн прячется за шторой с книгой?",
  },
  "nineteen-eighty-four": {
    title: "Гул телекрана", light: "mist", sound: "hum", pace: .87,
    question: "Какая деталь в доме Уинстона вас насторожила?",
  },
  "harry-potter-book": {
    title: "Огонь в камине", light: "sparks", sound: "fire", pace: 1.17,
    question: "Что на Тисовой улице первым привлекло ваше внимание?",
  },
  "the-prestige": {
    title: "Часовой механизм", light: "sparks", sound: "clock", pace: .68,
    question: "За чем вы следите во время фокуса — за руками или за взглядом?",
  },
  "shutter-island": {
    title: "Волны у парома", light: "mist", sound: "waves", pace: .79,
    question: "Что вам запомнилось в первом взгляде на остров?",
  },
  "shawshank-redemption": {
    title: "Дождь во дворе", light: "rain", sound: "rain", pace: .94,
    question: "Чьими глазами вы смотрите на Энди?",
  },
  "truman-show": {
    title: "Прибой Сихэвена", light: "stars", sound: "waves", pace: 1.22,
    question: "Какая деталь этого городка кажется вам слишком идеальной?",
  },
  "arrival": {
    title: "Туман над полем", light: "mist", sound: "space", pace: 1.28,
    question: "Что вы попробовали бы объяснить без единого слова?",
  },
  "dead-poets-society": {
    title: "Ветер в школьном парке", light: "leaves", sound: "wind", pace: .87,
    question: "Кого из ребят вы заметили на церемонии открытия года?",
  },
  severance: {
    title: "Гул ламп в коридоре", light: "mist", sound: "hum", pace: .72,
    question: "Какой вопрос вы задали бы, очнувшись в переговорной?",
  },
  "true-detective": {
    title: "Сумерки в Луизиане", light: "sparks", sound: "garden", pace: 1.21,
    question: "Чей рассказ о прошлом вы хотели бы услышать ещё раз?",
  },
  dark: {
    title: "Дождь в Виндене", light: "rain", sound: "rain", pace: .69,
    question: "Какая деталь в кадре помогла вам понять, где вы?",
  },
  "pride-and-prejudice": {
    title: "Сад в Лонгборне", light: "leaves", sound: "garden", pace: .89,
    question: "Кто из супругов Беннет лучше понимает собеседника?",
  },
  "flowers-for-algernon": {
    title: "Тиканье в лаборатории", light: "sparks", sound: "clock", pace: .89,
    question: "Что вы слышите в первых строках Чарли — волнение или надежду?",
  },
  interstellar: {
    title: "Сигнал среди звёзд", light: "stars", sound: "space", pace: .83,
    question: "Какой земной звук вы взяли бы с собой в космос?",
  },
  inception: {
    title: "Волны во сне", light: "mist", sound: "waves", pace: 1.42,
    question: "По какой детали вы узнаёте, что спите?",
  },
  sherlock: {
    title: "Дождь на Бейкер-стрит", light: "rain", sound: "rain", pace: 1.31,
    question: "Какую мелочь на месте Шерлока вы бы проверили первой?",
  },
  "harry-potter-film": {
    title: "Поезд за окном", light: "sparks", sound: "rails", pace: .98,
    question: "В каком кадре привычная улица впервые стала волшебной?",
  },
  "master-and-margarita": {
    title: "Вечер на Патриарших", light: "sparks", sound: "garden", pace: 1,
    question: "Какой звук вы представляете на пустой аллее у пруда?",
  },
  stalker: {
    title: "Дальний стук колёс", light: "mist", sound: "rails", pace: 1.12,
    question: "Что вы сначала услышали и лишь потом увидели?",
  },
  chernobyl: {
    title: "Ночной гул станции", light: "mist", sound: "hum", pace: 1.04,
    question: "Как в этой сцене меняется ощущение времени?",
  },
  "little-prince": {
    title: "Звёзды над пустыней", light: "stars", sound: "space", pace: 1.09,
    question: "Как бы вы объяснили взрослому, что нарисовано на картинке?",
  },
  beartown: {
    title: "Ветер над катком", light: "snow", sound: "wind", pace: .76,
    question: "По какой детали вы поняли, что для города значит хоккей?",
  },
  friends: {
    title: "Дождь за окном кофейни", light: "rain", sound: "rain", pace: 1.46,
    question: "К кому из компании вы подсели бы с чашкой кофе?",
  },
}

const california: Scenery = {
  title: "Калифорнийское шоссе", light: "mist", sound: "hum", pace: 1.34,
  question: "Чей взгляд на этот город вам ближе?",
}

export function storyAtmosphere(work: Work, saved?: WorkProgress) {
  const second = work.id === "true-detective" && saved?.bookmark.kind === "episode" && saved.bookmark.season === 2
  const scene = second ? california : scenes[work.id]
  const image = second ? "/atmospheres/true-detective-s2-hero.jpg" : work.headerSrc || work.coverSrc
  return scene && { ...scene, image }
}
