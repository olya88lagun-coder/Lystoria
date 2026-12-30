import type { AppState, Work, WorkProgress } from "./types"
import { personalShelf, resumeWork } from "./personal-shelf"
import { readingProgress } from "./reading-progress"
import { readingScreens, storyHref } from "./story-links"
import { formatBookmark } from "./bookmark"
import { noteHref, selectNotes } from "./notes"
import { getWork } from "./works"

export const closingQuestions: Record<string, string> = {
  "jane-eyre": "В какой момент Джейн стала по-настоящему свободной?",
  "hero-of-our-time": "Каким вы помните Печорина из рассказа Максима Максимыча и что изменил Журнал?",
  "war-and-peace": "Чей голос вы теперь слышите по-другому, когда перечитываете первый вечер у Шерер?",
  "anna-karenina": "Кто из героев ближе всего подошёл к своему представлению о счастье?",
  "east-of-eden": "Какой выбор героя вы вспоминали ещё долго после чтения?",
  "dead-souls": "Кого из встреченных Чичиковым людей вы теперь видите иначе?",
  "crime-and-punishment": "С чего, по-вашему, начинается настоящее раскаяние?",
  "eugene-onegin": "Как изменилось ваше отношение к Татьяне от первого письма до последней встречи?",
  "master-and-margarita": "Какой смысл вы теперь вкладываете в слово «покой»?",
  "little-prince": "Что вам больше всего хочется запомнить из разговора с Лисом?",
  "nineteen-eighty-four": "Что помогает человеку сохранить право на собственную память?",
  "pride-and-prejudice": "О ком вам пришлось дважды переменить мнение?",
  "flowers-for-algernon": "Как менялось ваше отношение к Чарли от отчёта к отчёту?",
  "harry-potter-book": "В какой момент школа стала для Гарри домом?",
  beartown: "Чей поступок в Бьорнстаде вы вспоминаете чаще всего?",
}

export function atLastChapter(work: Work, progress?: WorkProgress) {
  if (work.kind !== "book" || progress?.bookmark.kind !== "chapter") return false
  const { total, current } = readingProgress(work.id, progress.bookmark)
  return total > 0 && current >= total
}

export function discussionHref(work: Work) {
  return `/work/${work.id}?tab=companion` +
    (work.kind === "book" && !readingScreens.has(work.id) ? "#master-panel-discuss" : "")
}

// A first lesson can leave a note without creating a reading position.
export function lessonReturn(state: AppState) {
  const note = selectNotes(state.notes).find(note => note.origin === "lesson" && getWork(note.workId))
  const work = note && getWork(note.workId)
  return note && work ? { title: work.title, href: noteHref(note) } : undefined
}

export function readerReturn(state: AppState) {
  // Preserve an active story first. If none remain, invite reflection on a completed story.
  const work = resumeWork(state) ?? personalShelf(state).find(item => {
    const saved = state.progress[item.id]
    return saved?.status === "finished" && (item.kind !== "book" || atLastChapter(item, saved))
  })
  if (!work) return undefined
  const progress = state.progress[work.id]
  const last = atLastChapter(work, progress)
  const path = storyHref(work, progress)
  const discussion = discussionHref(work)
  const position = readingProgress(work.id, progress.bookmark)
  const label = formatBookmark(progress.bookmark)
  return {
    work, progress, last, path, discussion,
    href: last ? discussion : path,
    action: last ? "Обсудить финал" : "Продолжить с закладки",
    prompt: last ? closingQuestions[work.id] ?? "Что осталось с вами после последней страницы?" : "",
    position: last && /^Глава \d+$/.test(label) ? `${label} из ${position.total}` : label,
  }
}
