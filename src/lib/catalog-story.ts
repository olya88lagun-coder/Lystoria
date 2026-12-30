import type { CatalogEntry } from "./catalog"
import type { WorkProgress } from "./types"
import { getWork } from "./works"
import { storyHref } from "./story-links"
import { atLastChapter, discussionHref } from "./reader-return"
import { formatBookmark } from "./bookmark"
import { chapters, readingProgress, seasons } from "./reading-progress"

// Public invitations based on the premise alone. Keep book and film versions distinct.
export const invitations: Record<string, string> = {
  "hero-of-our-time": "Как меняется Печорин, когда о нём рассказывает другой человек?",
  "war-and-peace": "Когда среди множества голосов слышно, что человек говорит от себя?",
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
  interstellar: "Что можно пообещать дочери, если не знаешь, когда вернёшься?",
  inception: "Можно ли подбросить человеку мысль так, чтобы он считал её своей?",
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

const plurals = new Intl.PluralRules("ru")
function counted(n: number, one: string, few: string, many: string) {
  const form = plurals.select(n)
  return `${n} ${form === "one" ? one : form === "few" ? few : many}`
}

/** What the companion covers, independent of the reader's access or bookmark. */
export function catalogScope(entry: CatalogEntry) {
  const id = entry.workId
  if (!id || entry.status !== "live" || entry.level !== "world") return ""
  if (entry.kind === "film") return id === "harry-potter-film"
    ? "Первый фильм · разбор после просмотра" : "Разбор после просмотра"
  if (entry.kind === "series") {
    const lengths = seasons[id]
    if (!lengths?.length) return entry.coverage
    const total = lengths.reduce((sum, n) => sum + n, 0)
    const range = lengths.length === 1 ? "Мини-сериал" : `Сезоны 1–${lengths.length}`
    const episodes = id === "sherlock" ? `${total} основных серий` : counted(total, "серия", "серии", "серий")
    return `${range} · ${episodes}`
  }
  const total = chapters[id]
  if (!total) return entry.coverage
  const units = counted(total, "глава", "главы", "глав")
  switch (id) {
    case "hero-of-our-time": return "Две части · 5 повестей · 25 остановок"
    case "war-and-peace": return `Четыре тома и эпилог · ${units}`
    case "dead-souls": return `Первый том · ${units}`
    case "harry-potter-book": return `Первая книга · ${units}`
    case "nineteen-eighty-four": return `${total - 1} главы и приложение`
    case "master-and-margarita": return `${total - 1} главы и эпилог`
    case "crime-and-punishment": return "Шесть частей и эпилог · " + units
    case "flowers-for-algernon": return counted(total, "отчёт", "отчёта", "отчётов")
    case "pride-and-prejudice": return `Три тома · ${units}`
    default: return units
  }
}
