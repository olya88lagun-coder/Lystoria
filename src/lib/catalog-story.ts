import type { CatalogEntry } from "./catalog"
import type { WorkProgress } from "./types"
import { getWork } from "./works"
import { storyHref } from "./story-links"
import { atLastChapter, discussionHref } from "./reader-return"
import { formatBookmark } from "./bookmark"
import { readingProgress } from "./reading-progress"

// Public invitations based on the premise alone. Keep book and film versions distinct.
export const invitations: Record<string, string> = {
  "anna-karenina": "Что делает семью счастливой, если у каждого своё представление о счастье?",
  "east-of-eden": "Как понять, что отец любит тебя так же сильно, как брата?",
  "dead-souls": "Что о хозяине дома расскажут его вещи, пока он сам молчит?",
  "crime-and-punishment": "Можно ли оправдать один жестокий поступок тысячей добрых дел?",
  "eugene-onegin": "Как распознать искреннее чувство, если привык играть роль?",
  "jane-eyre": "Как найти свой дом и сохранить право решать за себя?",
  "nineteen-eighty-four": "Как проверить собственные воспоминания, если прошлое можно переписать?",
  "harry-potter-book": "Что меняется, когда тебе впервые приходит письмо на твоё имя?",
  "the-prestige": "Куда смотрит зритель, пока иллюзионист готовит свой главный трюк?",
  "shutter-island": "Как отличить улику от того, что очень хочется увидеть?",
  "shawshank-redemption": "Какая маленькая привычка помогает сохранить ощущение свободы?",
  "truman-show": "С какой мелочи вы бы начали подозревать, что за вами наблюдают?",
  arrival: "Как задать первый вопрос тому, кто совсем иначе устроен?",
  "dead-poets-society": "Что бы вы сказали, если бы перестали подбирать правильный ответ?",
  severance: "Какой вопрос вы задали бы себе, если бы ничего не помнили о своей работе?",
  "true-detective": "Что можно узнать о сыщике по тому, какие детали он замечает?",
  dark: "Сколько тайн может хранить город, где все друг друга знают?",
  "pride-and-prejudice": "Сколько нужно встреч, чтобы усомниться в первом впечатлении?",
  "flowers-for-algernon": "Что мы узнаём о Чарли из того, как он пишет?",
  interstellar: "Как измерить расстояние до дома, если его приходится считать в годах?",
  inception: "Какую деталь вы проверили бы первой, чтобы отличить сон от яви?",
  sherlock: "Что видит Шерлок в комнате, в которую вы только что вошли?",
  "harry-potter-film": "В каком кадре незнакомая школа впервые становится похожа на дом?",
  "master-and-margarita": "Что страннее на Патриарших — появление незнакомца или полное безлюдье?",
  stalker: "Вы бы доверились проводнику, если бы видели цель прямо перед собой?",
  chernobyl: "Чего стоит сказать правду, когда её никто не готов услышать?",
  "little-prince": "Почему из тысячи похожих роз нам так дорога одна?",
  beartown: "Где заканчивается преданность команде и начинается страх её подвести?",
  friends: "Кто первым заметит, что за шуткой друга прячется тревога?",
}

export function catalogVisit(entry: CatalogEntry, progress?: WorkProgress) {
  const work = entry.workId && getWork(entry.workId)
  const start = { href: `/work/${entry.workId}`, action: "Открыть", position: "", percent: null }
  if (!work || !progress || progress.workId !== work.id || progress.status === "want") return start
  if (atLastChapter(work, progress)) {
    return { href: discussionHref(work), action: "Обсудить финал", position: formatBookmark(progress.bookmark), percent: 100 }
  }
  if (progress.status === "finished") {
    return { ...start, position: work.kind === "book" ? "Прочитано" : "Просмотрено" }
  }
  const meter = readingProgress(work.id, progress.bookmark)
  const href = storyHref(work, progress)
  if (href === start.href || meter.current <= 0) return start
  const mark = progress.bookmark
  const position = mark.kind === "episode" ? `Сезон ${mark.season} · Серия ${mark.episode}` : formatBookmark(mark)
  return { href, action: "Продолжить", position, percent: meter.total ? meter.percent : null }
}

export function catalogRuntime(entry: CatalogEntry) {
  const work = entry.workId && getWork(entry.workId)
  if (!work || !work.durationMinutes) return ""
  const h = Math.floor(work.durationMinutes / 60)
  const m = work.durationMinutes % 60
  return [h && `${h} ч`, m && `${m} мин`].filter(Boolean).join(" ")
}
