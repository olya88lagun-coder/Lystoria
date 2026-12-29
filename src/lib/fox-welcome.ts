import { hasBookmark, personalShelf, shelfActivity } from "./personal-shelf"
import { atLastChapter, closingQuestions } from "./reader-return"
import { readingProgress } from "./reading-progress"
import type { AppState, Work } from "./types"

export type FoxPose = "welcome" | "reading" | "found" | "letter"
const week = 7 * 24 * 60 * 60 * 1000

// A new note or chat also counts as a visit. Only dates are needed here.
export function waitingBook(state: AppState, now: number) {
  const activity = shelfActivity(state)
  return personalShelf(state, activity).find(work => {
    const saved = state.progress[work.id]
    return work.kind === "book" && saved && saved.status !== "want" && saved.status !== "finished"
      && hasBookmark(saved) && !atLastChapter(work, saved)
      && now - Date.parse(activity.get(work.id) ?? "") >= week
  })
}

export function foxWelcome(work: Work, state: AppState, question: string, waiting?: Work): {
  pose: FoxPose; label: string; line: string
} {
  const saved = state.progress[work.id]
  if (!saved || saved.status === "want") {
    return { pose: "welcome", label: "Лис встречает вас", line: question }
  }
  if (atLastChapter(work, saved)) {
    if (saved.letter && !saved.letter.reply) return {
      pose: "letter", label: "Письмо к последней главе",
      line: "Я сберёг ваш конверт. Сравним первую догадку с тем, что вы думаете теперь?",
    }
    return {
      pose: saved.letter ? "letter" : "found", label: "У последней главы",
      line: closingQuestions[work.id] ?? "Какую страницу вам захотелось перечитать?",
    }
  }
  if (work.kind === "film" && saved.status === "finished") return {
    pose: "found", label: "После титров", line: "Какой кадр вы теперь видите иначе?",
  }
  if (work.kind === "series" && saved.bookmark.kind === "episode" && saved.bookmark.episode > 0) {
    const { current, total } = readingProgress(work.id, saved.bookmark)
    if (current === total || saved.status === "finished") return {
      pose: "found", label: "После просмотра", line: "Какая сцена из первых серий теперь кажется вам важнее?",
    }
  }
  if (waiting?.id === work.id) return {
    pose: "found", label: "Давно не открывали",
    line: "Я оставил закладку на месте. Вспомним, на чём остановились?",
  }
  if (!hasBookmark(saved)) return { pose: "welcome", label: "С чего начнём?", line: question }
  return { pose: "reading", label: "С возвращением!", line: question }
}
